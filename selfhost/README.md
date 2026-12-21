# Self-hosted virtual try-on

This directory runs FASHN VTON 1.5 behind a small FastAPI service. The service expects an NVIDIA GPU with a working Docker NVIDIA runtime. The current Windows development computer does not have to run this service. Use a GPU host or a GPU cloud instance.

## Requirements

- Linux or Windows with Docker Desktop and the NVIDIA Container Toolkit
- NVIDIA GPU with enough VRAM for the model and preprocessing models
- Docker Compose v2
- About 2 GB for the main model weights plus the DWPose and human parser assets

## First run with Docker

From this directory, create the local environment file.

On Linux or macOS:

~~~bash
cp .env.example .env
~~~

On Windows PowerShell:

~~~powershell
Copy-Item .env.example .env
~~~

Edit .env and replace TRYON_LOCAL_TOKEN with a long random value. The service refuses inference requests when this value is missing. OUTPUT_URL_SECRET can stay empty because it defaults to the same Token.

Build the pinned model image and download the weights.

~~~bash
docker compose build
docker compose run --rm tryon python3.10 /opt/fashn-vton-1.5/scripts/download_weights.py --weights-dir /app/weights
docker compose up -d
~~~

Check the service.

~~~bash
curl http://localhost:8000/health
~~~

The first try-on request loads the model into GPU memory. The ready field becomes true after that first successful load. Keep only one inference at a time on a small GPU.

## Connect the web app

Set the API proxy environment variables:

~~~text
TRYON_PROVIDER=local
TRYON_LOCAL_URL=https://your-gpu-domain.example
TRYON_LOCAL_TOKEN=the-same-token-as-.env
~~~

TRYON_LOCAL_URL must be reachable from the server running api/tryon.js. A Vercel Function cannot reach localhost on your personal computer. For a public demo, deploy this GPU service on a public HTTPS host or run the static app and API proxy on the same GPU host.

The service returns a signed output URL that expires after OUTPUT_TTL_SECONDS, with a default of 24 hours. Output files are cleaned up after expiry. Do not expose the service without HTTPS and a long random Token.

## Local API contract

POST /tryon accepts:

~~~json
{
  "model_image": "data:image/jpeg;base64,...",
  "garment_image": "data:image/jpeg;base64,...",
  "category": "tops",
  "garment_photo_type": "flat-lay"
}
~~~

The response is:

~~~json
{
  "id": "result-id",
  "status": "completed",
  "output": "https://your-gpu-domain.example/outputs/result.png?expires=...&signature=...",
  "expires_at": 1730000000
}
~~~

The current browser UI sends category=auto, which the service maps to DEFAULT_CATEGORY. Set DEFAULT_CATEGORY=tops, bottoms, or one-pieces for the first version. Accessory try-on is outside this model's supported categories.
