import os
import signal
import subprocess
from dataclasses import dataclass
from typing import Optional


@dataclass
class StreamState:
    rtsp_url: str
    hls_url: str
    pid: int


class StreamManager:
    """Manage RTSP -> MediaMTX pipeline via ffmpeg."""

    def __init__(self):
        self._proc: Optional[subprocess.Popen] = None
        self._state: Optional[StreamState] = None

        # Ports should match docker-compose or your MediaMTX config
        self.mediamtx_host = os.getenv("MEDIAMTX_HOST", "127.0.0.1")
        self.mediamtx_rtsp_port = int(os.getenv("MEDIAMTX_RTSP_PORT", "8554"))
        self.mediamtx_hls_port = int(os.getenv("MEDIAMTX_HLS_PORT", "8888"))
        self.stream_key = os.getenv("STREAM_KEY", "live")

    def status(self):
        if self._proc is None:
            return {"running": False}
        return {
            "running": self._proc.poll() is None,
            "pid": self._proc.pid,
            "rtspUrl": self._state.rtsp_url if self._state else None,
            "hlsUrl": self._state.hls_url if self._state else None,
        }

    def start(self, rtsp_url: str) -> StreamState:
        # Stop any existing process before starting a new one
        self.stop()

        publish_url = f"rtsp://{self.mediamtx_host}:{self.mediamtx_rtsp_port}/{self.stream_key}"
        hls_url = f"http://{self.mediamtx_host}:{self.mediamtx_hls_port}/{self.stream_key}/index.m3u8"

        cmd = [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-rtsp_transport",
            "tcp",
            "-i",
            rtsp_url,
            "-c",
            "copy",
            "-f",
            "rtsp",
            publish_url,
        ]

        # Launch ffmpeg, discard stdout, keep stderr for diagnostics
        self._proc = subprocess.Popen(
            cmd,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        self._state = StreamState(rtsp_url=rtsp_url, hls_url=hls_url, pid=self._proc.pid)
        return self._state

    def stop(self):
        if self._proc is None:
            return
        try:
            if self._proc.poll() is None:
                os.kill(self._proc.pid, signal.SIGTERM)
        finally:
            self._proc = None
            self._state = None
