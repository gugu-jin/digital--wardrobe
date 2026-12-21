# Self-hosted AI try-on

The repository now supports two try-on providers.

- fashn_api uses the hosted FASHN API.
- local sends the same request to the FastAPI service in selfhost.

## Architecture

~~~text
Browser -> Vercel /api/tryon -> GPU host /tryon -> FASHN VTON 1.5
~~~

Vercel should only proxy the request. PyTorch and the model weights belong on a separate GPU service.

## Configuration

~~~env
TRYON_PROVIDER=local
TRYON_LOCAL_URL=https://your-gpu-host.example.com
TRYON_LOCAL_TOKEN=your-random-token
~~~

The GPU service uses the matching TRYON_LOCAL_TOKEN value. It returns signed output URLs that expire automatically. See selfhost/README.md for direct and Docker setup.

## Current limitation

The development computer used for this repository has no NVIDIA GPU. The service code and deployment files are ready, but a real generated image requires a Linux machine or cloud server with an NVIDIA GPU and downloaded model weights.
