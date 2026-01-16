import React, { useState } from 'react';
import { useOverlays } from '../context/OverlayContext';

interface ToolbarProps {
  rtspUrl: string;
  onRtspUrlChange: (url: string) => void;
  onStart: () => void;
  onStop: () => void;
  isRunning: boolean;
  isBusy: boolean;
  error: string | null;
}

const Toolbar: React.FC<ToolbarProps> = ({ rtspUrl, onRtspUrlChange, onStart, onStop, isRunning, isBusy, error }) => {
  const { addOverlay } = useOverlays();
  const [showTextModal, setShowTextModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [textContent, setTextContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const handleAddTextOverlay = () => {
    if (!textContent.trim()) return;
    
    addOverlay({
      type: 'text',
      content: textContent,
      x: 50,
      y: 50,
      width: 200,
      height: 60,
      fontSize: 16,
      fontColor: '#ffffff',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      opacity: 1,
    });
    
    setTextContent('');
    setShowTextModal(false);
  };

  const handleAddImageOverlay = () => {
    if (!imageUrl.trim()) return;
    
    addOverlay({
      type: 'image',
      content: imageUrl,
      x: 50,
      y: 50,
      width: 150,
      height: 150,
      opacity: 1,
    });
    
    setImageUrl('');
    setShowImageModal(false);
  };

  return (
    <>
      <div className="bg-gray-800 rounded-lg p-4 space-y-4">
        {/* RTSP URL Input */}
        <div className="space-y-2">
          <label className="block text-sm text-gray-300">RTSP URL</label>
          <input
            type="url"
            value={rtspUrl}
            onChange={(e) => onRtspUrlChange(e.target.value)}
            placeholder="rtsp://camera/stream"
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-sm"
          />
          <div className="flex gap-2">
            <button
              onClick={onStart}
              disabled={isBusy || isRunning}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded transition-colors text-sm"
            >
              {isRunning ? 'Streaming' : isBusy ? 'Starting...' : 'Start RTSP'}
            </button>
            <button
              onClick={onStop}
              disabled={isBusy || !isRunning}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed text-white rounded transition-colors text-sm"
            >
              Stop
            </button>
          </div>
          <p className="text-xs text-gray-500">
            RTSP is converted to HLS for browser playback (requires FFmpeg + MediaMTX running locally).
          </p>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        {/* Add Overlay Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowTextModal(true)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Add Text
          </button>
          <button
            onClick={() => setShowImageModal(true)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Add Image
          </button>
        </div>
      </div>

      {/* Text Overlay Modal */}
      {showTextModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">Add Text Overlay</h3>
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Enter overlay text..."
              className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none resize-none mb-4"
              rows={3}
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setTextContent('');
                  setShowTextModal(false);
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTextOverlay}
                disabled={!textContent.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded transition-colors"
              >
                Add Overlay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Overlay Modal */}
      {showImageModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">Add Image Overlay</h3>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Enter image URL..."
              className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none mb-4"
              autoFocus
            />
            {imageUrl && (
              <div className="mb-4 bg-gray-700 rounded p-2">
                <p className="text-xs text-gray-400 mb-2">Preview:</p>
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="max-h-32 mx-auto object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setImageUrl('');
                  setShowImageModal(false);
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddImageOverlay}
                disabled={!imageUrl.trim()}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded transition-colors"
              >
                Add Overlay
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Toolbar;
