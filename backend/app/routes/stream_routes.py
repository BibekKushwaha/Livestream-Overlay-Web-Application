from flask import Blueprint, jsonify, request

from app.services.stream_manager import StreamManager

stream_bp = Blueprint("stream", __name__, url_prefix="/api/stream")
manager = StreamManager()


@stream_bp.get("/status")
def status():
    return jsonify(manager.status())


@stream_bp.post("/start")
def start():
    data = request.get_json(silent=True) or {}
    rtsp_url = (data.get("rtspUrl") or "").strip()

    if not rtsp_url.lower().startswith("rtsp://"):
        return jsonify({"success": False, "error": "rtspUrl must start with rtsp://"}), 400

    state = manager.start(rtsp_url)
    return jsonify({"success": True, "rtspUrl": state.rtsp_url, "hlsUrl": state.hls_url, "pid": state.pid})


@stream_bp.post("/stop")
def stop():
    manager.stop()
    return jsonify({"success": True})
