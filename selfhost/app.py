"""Self-hosted FASHN VTON 1.5 inference service.

The service accepts browser-friendly data URLs and returns a short-lived signed
URL for the generated image. Run it on a GPU machine and keep it behind HTTPS.
"""
from __future__ import annotations

import asyncio
import base64
import binascii
import hashlib
import hmac
import io
import os
import secrets
import threading
import time
import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.responses import FileResponse
from PIL import Image
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

WEIGHTS_DIR = Path(os.getenv("WEIGHTS_DIR", "/app/weights"))
OUTPUT_DIR = Path(os.getenv("OUTPUT_DIR", "/app/outputs"))
PUBLIC_BASE_URL = os.getenv("PUBLIC_BASE_URL", "http://127.0.0.1:8000").rstrip("/")
LOCAL_TOKEN = os.getenv("TRYON_LOCAL_TOKEN", "")
OUTPUT_URL_SECRET = os.getenv("OUTPUT_URL_SECRET") or LOCAL_TOKEN
OUTPUT_TTL_SECONDS = max(300, int(os.getenv("OUTPUT_TTL_SECONDS", "86400")))
DEFAULT_CATEGORY = os.getenv("DEFAULT_CATEGORY", "tops")
DEFAULT_GARMENT_PHOTO_TYPE = os.getenv("GARMENT_PHOTO_TYPE", "flat-lay")
MAX_IMAGE_CHARS = int(os.getenv("MAX_IMAGE_CHARS", "7000000"))

app = FastAPI(title="Digital Wardrobe Self-hosted Try-On", version="0.1.0")

_pipeline: Any | None = None
_pipeline_error: str | None = None
_pipeline_lock = threading.Lock()
_inference_lock = asyncio.Lock()


class TryOnRequest(BaseModel):
    model_image: str = Field(min_length=20)
    garment_image: str = Field(min_length=20)
    category: str = "auto"
    garment_photo_type: str | None = None
    num_timesteps: int = Field(default=30, ge=20, le=50)
    guidance_scale: float = Field(default=1.5, ge=0.5, le=5.0)
    seed: int = Field(default=42, ge=0, le=2**31 - 1)


def check_token(authorization: str | None) -> None:
    if not LOCAL_TOKEN:
        raise HTTPException(status_code=503, detail="TRYON_LOCAL_TOKEN is not configured")
    expected = "Bearer " + LOCAL_TOKEN
    if not authorization or not secrets.compare_digest(authorization, expected):
        raise HTTPException(status_code=401, detail="Invalid local try-on token")


def output_signature(file_name: str, expires: int) -> str:
    if not OUTPUT_URL_SECRET:
        raise HTTPException(status_code=503, detail="OUTPUT_URL_SECRET is not configured")
    payload = f"{file_name}:{expires}".encode("utf-8")
    return hmac.new(OUTPUT_URL_SECRET.encode("utf-8"), payload, hashlib.sha256).hexdigest()


def verify_output_access(file_name: str, expires: int | None, signature: str | None) -> None:
    if expires is None or not signature:
        raise HTTPException(status_code=401, detail="Signed output URL required")
    if expires < int(time.time()):
        raise HTTPException(status_code=410, detail="Output URL expired")
    expected = output_signature(file_name, expires)
    if not secrets.compare_digest(signature, expected):
        raise HTTPException(status_code=403, detail="Invalid output URL signature")


def cleanup_outputs() -> None:
    cutoff = time.time() - OUTPUT_TTL_SECONDS
    try:
        for path in OUTPUT_DIR.iterdir():
            if path.is_file() and path.suffix.lower() == ".png" and path.stat().st_mtime < cutoff:
                path.unlink()
    except FileNotFoundError:
        return
    except OSError:
        return


def decode_image(value: str, field_name: str) -> Image.Image:
    if len(value) > MAX_IMAGE_CHARS:
        raise HTTPException(status_code=413, detail=f"{field_name} is too large")
    payload = value
    if value.startswith("data:"):
        try:
            header, payload = value.split(",", 1)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=f"Invalid {field_name} data URL") from exc
        if ";base64" not in header:
            raise HTTPException(status_code=400, detail=f"{field_name} must be base64 encoded")
    try:
        raw = base64.b64decode(payload, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid {field_name} base64") from exc
    try:
        with Image.open(io.BytesIO(raw)) as image:
            return image.convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid {field_name} image") from exc


def normalize_category(category: str) -> str:
    value = (category or DEFAULT_CATEGORY).lower().strip()
    if value == "auto":
        value = DEFAULT_CATEGORY
    aliases = {"top": "tops", "bottom": "bottoms", "one_piece": "one-pieces", "onepiece": "one-pieces"}
    value = aliases.get(value, value)
    if value not in {"tops", "bottoms", "one-pieces"}:
        raise HTTPException(status_code=400, detail="category must be tops, bottoms, or one-pieces")
    return value


def get_pipeline():
    global _pipeline, _pipeline_error
    if _pipeline is not None:
        return _pipeline
    with _pipeline_lock:
        if _pipeline is not None:
            return _pipeline
        try:
            from fashn_vton import TryOnPipeline
            _pipeline = TryOnPipeline(weights_dir=str(WEIGHTS_DIR), device=os.getenv("TRYON_DEVICE") or None)
            _pipeline_error = None
            return _pipeline
        except Exception as exc:
            _pipeline_error = str(exc)
            raise HTTPException(
                status_code=503,
                detail="Try-on model is not ready. Download weights and check the GPU service logs.",
            ) from exc


def infer_sync(request: TryOnRequest) -> Image.Image:
    pipeline = get_pipeline()
    person = decode_image(request.model_image, "model_image")
    garment = decode_image(request.garment_image, "garment_image")
    result = pipeline(
        person_image=person,
        garment_image=garment,
        category=normalize_category(request.category),
        garment_photo_type=request.garment_photo_type or DEFAULT_GARMENT_PHOTO_TYPE,
        num_samples=1,
        num_timesteps=request.num_timesteps,
        guidance_scale=request.guidance_scale,
        seed=request.seed,
        segmentation_free=True,
    )
    if not result.images:
        raise RuntimeError("The model returned no image")
    return result.images[0]


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "ready": _pipeline is not None,
        "auth_configured": bool(LOCAL_TOKEN),
        "output_signing_configured": bool(OUTPUT_URL_SECRET),
        "weights_dir": str(WEIGHTS_DIR),
        "pipeline_error": _pipeline_error,
    }


@app.post("/tryon")
async def tryon(request: TryOnRequest, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    check_token(authorization)
    async with _inference_lock:
        image = await run_in_threadpool(infer_sync, request)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    cleanup_outputs()
    file_name = f"{uuid.uuid4().hex}.png"
    output_path = OUTPUT_DIR / file_name
    image.save(output_path, format="PNG")
    expires = int(time.time()) + OUTPUT_TTL_SECONDS
    signature = output_signature(file_name, expires)
    return {
        "id": file_name.removesuffix(".png"),
        "status": "completed",
        "output": f"{PUBLIC_BASE_URL}/outputs/{file_name}?expires={expires}&signature={signature}",
        "expires_at": expires,
    }


@app.get("/outputs/{file_name}")
def output_file(
    file_name: str,
    expires: int | None = Query(default=None),
    signature: str | None = Query(default=None),
):
    verify_output_access(file_name, expires, signature)
    path = (OUTPUT_DIR / file_name).resolve()
    if path.parent != OUTPUT_DIR.resolve() or not path.is_file():
        raise HTTPException(status_code=404, detail="Output not found")
    return FileResponse(path)


if __name__ == "__main__":
    import uvicorn

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    uvicorn.run("app:app", host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
