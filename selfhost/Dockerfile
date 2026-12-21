FROM nvidia/cuda:12.4.1-cudnn-runtime-ubuntu22.04

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    HF_HOME=/app/.cache/huggingface

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3.10 python3.10-venv python3-pip git ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN python3.10 -m pip install --upgrade pip setuptools wheel
RUN python3.10 -m pip install --index-url https://download.pytorch.org/whl/cu124 \
    torch==2.5.1 torchvision==0.20.1

WORKDIR /opt/fashn-vton-1.5
ARG FASHN_VTON_COMMIT=194a30deb69ebf9acc445a13a8695a0d85aa16ea
RUN git init . \
    && git remote add origin https://github.com/fashn-AI/fashn-vton-1.5.git \
    && git fetch --depth 1 origin ${FASHN_VTON_COMMIT} \
    && git checkout FETCH_HEAD \
    && python3.10 -m pip install -e .

WORKDIR /app
COPY requirements.txt .
RUN python3.10 -m pip install -r requirements.txt
COPY app.py .

RUN mkdir -p /app/weights /app/outputs /app/.cache/huggingface

ENV WEIGHTS_DIR=/app/weights \
    OUTPUT_DIR=/app/outputs \
    PORT=8000

EXPOSE 8000
CMD ["python3.10", "app.py"]
