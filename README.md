# LiveSitter — Minimal README

A minimal, interview-ready README for running and testing LiveSitter.

## Quick start

Prerequisites: Node.js (18+), Python (3.10+). MongoDB, ffmpeg, and Docker are optional.

Backend (defaults to http://localhost:5001/api):

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python run.py
```

Frontend (defaults to http://localhost:5173):

```bash
cd frontend
npm install
npm run dev
```

## Provide / change RTSP URL
- UI: Paste an `rtsp://...` URL into the RTSP field and click **Start RTSP**.
- API: Start pipeline

```bash
curl -X POST http://localhost:5001/api/stream/start \
  -H "Content-Type: application/json" \
  -d '{"rtspUrl":"rtsp://your-camera/stream"}'
```
Stop pipeline:

```bash
curl -X POST http://localhost:5001/api/stream/stop
```

Check status:

```bash
curl http://localhost:5001/api/stream/status
```

## API Summary (base: /api)
- GET `/api/health`
- GET `/api/stream/status`
- POST `/api/stream/start` { rtspUrl }
- POST `/api/stream/stop`
- GET `/api/settings` | PUT `/api/settings`
- GET `/api/overlays` | GET `/api/overlays/:id` | POST `/api/overlays` | PUT `/api/overlays/:id` | DELETE `/api/overlays/:id`

Notes:
- If MongoDB is not available the server uses in-memory, non-persistent storage.
- RTSP must start with `rtsp://`. On success, backend returns an `hlsUrl` for browser playback.

License: MIT
