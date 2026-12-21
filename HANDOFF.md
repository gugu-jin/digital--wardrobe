# Digital Wardrobe handoff

This document is for the next Codex session or developer who continues the project.

## Repository

- GitHub: https://github.com/gugu-jin/digital--wardrobe
- Main branch: main
- Latest completed milestone: native Expo mobile prototype
- Reference milestone commit: 6dfa00b

Clone it with:

~~~bash
git clone https://github.com/gugu-jin/digital--wardrobe.git
cd digital--wardrobe
git checkout main
~~~

Never commit API keys, tokens, private photos, model weights, or generated user images.

## Current product state

### Web and PWA

The root project is a static HTML/CSS/JavaScript demo. It includes:

- wardrobe overview
- item creation and search
- storage locations
- model profile
- order import demo
- try-on UI
- mobile-first cream-yellow visual design
- PWA manifest and service worker

The browser data currently uses localStorage. Order import is demo data.

### Self-hosted try-on

The self-hosting code is in the selfhost directory.

It contains:

- selfhost/app.py
- selfhost/Dockerfile
- selfhost/docker-compose.yml
- selfhost/.env.example
- selfhost/README.md

The model is FASHN VTON 1.5. The current development computer has no NVIDIA GPU, so real inference has not been run here.

On a Linux NVIDIA GPU host:

~~~bash
cd selfhost
cp .env.example .env
docker compose build
docker compose run --rm tryon python3.10 /opt/fashn-vton-1.5/scripts/download_weights.py --weights-dir /app/weights
docker compose up -d
curl http://localhost:8000/health
~~~

Set a long random TRYON_LOCAL_TOKEN in .env. For a public deployment, set PUBLIC_BASE_URL to the HTTPS domain of the GPU service.

Then configure the web proxy environment:

~~~env
TRYON_PROVIDER=local
TRYON_LOCAL_URL=https://your-gpu-domain.example.com
TRYON_LOCAL_TOKEN=the-same-token
~~~

Keep the GPU service behind HTTPS and token authentication. Generated output URLs are signed and expire automatically. Do not use localhost as TRYON_LOCAL_URL for a Vercel deployment.

## Native mobile app

The Expo + React Native prototype is in the mobile directory.

It currently includes six screens:

- today
- closet
- try-on lab
- order import
- storage locations
- model profile

Run it after installing Node.js and npm:

~~~bash
cd mobile
npm install
npx expo start
~~~

Scan the QR code with Expo Go. The native prototype currently uses offline sample data. It does not yet connect to Supabase or the real try-on service.

## Design source

The Figma-ready design specification is:

docs/mobile-design-spec.md

A real Figma cloud file has not been created because the previous workspace did not have a Figma account connection. Treat the design specification as the source of truth until a Figma file is available.

## Recommended next milestones

1. Install Node.js and run the Expo prototype on an Android or iOS device.
2. Refine the six native screens after real-device review.
3. Add image selection and local wardrobe persistence.
4. Add Supabase authentication, database, and image storage.
5. Connect the native try-on screen to the existing server-side adapter.
6. Deploy the self-hosted GPU service and test real inference.
7. Implement real Taobao order authorization after the core wardrobe and try-on flows are stable.
8. Build Android and iOS release artifacts with Expo Build.

## Important product decisions

- Keep AI provider access behind a server-side adapter.
- Keep sensitive model photos and body measurements private.
- Do not implement Taobao authorization before the core wardrobe and try-on flows are usable.
- Keep the web demo and native mobile app sharing the same product vocabulary and data model.
