import React, { useState, useEffect } from 'react';
import { OverlayProvider } from './context/OverlayContext';
import VideoPlayer from './components/VideoPlayer';
import OverlayCanvas from './components/OverlayCanvas';
import Toolbar from './components/Toolbar';
import OverlayList from './components/OverlayList';
import OverlayEditor from './components/OverlayEditor';
import { healthApi, streamApi } from './services/api';

// Sample HLS streams for testing
const SAMPLE_STREAMS = [
  { name: 'Big Buck Bunny', url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
  { name: 'Sintel', url: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8' },
  { name: 'Tears of Steel', url: 'https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8' },
];

const App: React.FC = () => {
  const [inputUrl, setInputUrl] = useState(''); // user RTSP input
  const [playerUrl, setPlayerUrl] = useState(SAMPLE_STREAMS[0].url); // what the player consumes (HLS)
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [isStarting, setIsStarting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const health = await healthApi.check();
      setApiStatus(health ? 'connected' : 'disconnected');

      // If a stream is already running on the backend, adopt it
      const status = await streamApi.status();
      if (status?.running && status.hlsUrl) {
        setPlayerUrl(status.hlsUrl);
        setIsRunning(true);
        if (status.rtspUrl) setInputUrl(status.rtspUrl);
      }
    };
    init();
  }, []);

  const handleStart = async () => {
    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setStreamError('Enter an RTSP URL (rtsp://...)');
      return;
    }

    setIsStarting(true);
    setStreamError(null);
    const res = await streamApi.start(trimmed);
    if (res?.hlsUrl) {
      setPlayerUrl(res.hlsUrl);
      setIsRunning(true);
    } else {
      setStreamError('Failed to start stream. Check the RTSP URL and that FFmpeg/MediaMTX are running.');
    }
    setIsStarting(false);
  };

  const handleStop = async () => {
    setIsStarting(true);
    await streamApi.stop();
    setIsRunning(false);
    setIsStarting(false);
  };

  const handleQuickLoad = (url: string) => {
    setPlayerUrl(url);
    setInputUrl(url);
    setIsRunning(false); // This is a direct HLS/MP4 load, not RTSP pipeline
  };

  return (
    <OverlayProvider>
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                LiveStream Overlay Editor
              </h1>
              {/* API Status Indicator */}
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  apiStatus === 'connected' ? 'bg-green-500' : 
                  apiStatus === 'disconnected' ? 'bg-red-500' : 
                  'bg-yellow-500 animate-pulse'
                }`} />
                <span className="text-xs text-gray-400">
                  {apiStatus === 'connected' ? 'API Connected' : 
                   apiStatus === 'disconnected' ? 'API Offline (Local Mode)' : 
                   'Connecting...'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Quick Load:</span>
              {SAMPLE_STREAMS.map((stream) => (
                <button
                  key={stream.name}
                  onClick={() => handleQuickLoad(stream.url)}
                  className={`px-3 py-1 text-xs rounded transition-colors ${
                    playerUrl === stream.url
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {stream.name}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Video Player Area */}
            <div className="lg:col-span-3">
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="aspect-video">
                  <OverlayCanvas>
                    <VideoPlayer hlsUrl={playerUrl} />
                  </OverlayCanvas>
                </div>
              </div>
            </div>

            {/* Sidebar - Controls */}
            <div className="space-y-4">
              <Toolbar
                rtspUrl={inputUrl}
                onRtspUrlChange={setInputUrl}
                onStart={handleStart}
                onStop={handleStop}
                isRunning={isRunning}
                isBusy={isStarting}
                error={streamError}
              />
              <OverlayList />
              <OverlayEditor />
            </div>
          </div>
        </main>
      </div>
    </OverlayProvider>
  );
};

export default App;