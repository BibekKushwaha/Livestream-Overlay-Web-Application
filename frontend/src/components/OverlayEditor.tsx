import React, { useState } from 'react';
import { useOverlays } from '../context/OverlayContext';

const OverlayEditor: React.FC = () => {
  const { overlays, selectedOverlayId, updateOverlay, removeOverlay } = useOverlays();
  const selectedOverlay = overlays.find((o) => o.id === selectedOverlayId);

  const [localContent, setLocalContent] = useState('');

  React.useEffect(() => {
    if (selectedOverlay) {
      setLocalContent(selectedOverlay.content);
    }
  }, [selectedOverlay?.id]);

  if (!selectedOverlay) {
    return (
      <div className="p-4 bg-gray-800 rounded-lg">
        <p className="text-gray-400 text-center">Select an overlay to edit</p>
      </div>
    );
  }

  const handleContentChange = (value: string) => {
    setLocalContent(value);
    updateOverlay(selectedOverlay.id, { content: value });
  };

  return (
    <div className="p-4 bg-gray-800 rounded-lg space-y-4">
      <h3 className="text-lg font-semibold text-white">Edit Overlay</h3>

      {/* Content */}
      <div>
        <label className="block text-sm text-gray-300 mb-1">
          {selectedOverlay.type === 'text' ? 'Text Content' : 'Image URL'}
        </label>
        {selectedOverlay.type === 'text' ? (
          <textarea
            value={localContent}
            onChange={(e) => handleContentChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
            rows={3}
          />
        ) : (
          <input
            type="url"
            value={localContent}
            onChange={(e) => handleContentChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
            placeholder="https://example.com/image.png"
          />
        )}
      </div>

      {/* Text-specific options */}
      {selectedOverlay.type === 'text' && (
        <>
          {/* Font Size */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">
              Font Size: {selectedOverlay.fontSize || 16}px
            </label>
            <input
              type="range"
              min="10"
              max="72"
              value={selectedOverlay.fontSize || 16}
              onChange={(e) =>
                updateOverlay(selectedOverlay.id, { fontSize: parseInt(e.target.value) })
              }
              className="w-full accent-blue-500"
            />
          </div>

          {/* Font Color */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">Font Color</label>
            <input
              type="color"
              value={selectedOverlay.fontColor || '#ffffff'}
              onChange={(e) =>
                updateOverlay(selectedOverlay.id, { fontColor: e.target.value })
              }
              className="w-full h-10 rounded cursor-pointer"
            />
          </div>

          {/* Background Color */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">Background Color</label>
            <input
              type="color"
              value={selectedOverlay.backgroundColor || '#000000'}
              onChange={(e) =>
                updateOverlay(selectedOverlay.id, { backgroundColor: e.target.value })
              }
              className="w-full h-10 rounded cursor-pointer"
            />
          </div>
        </>
      )}

      {/* Opacity */}
      <div>
        <label className="block text-sm text-gray-300 mb-1">
          Opacity: {Math.round((selectedOverlay.opacity ?? 1) * 100)}%
        </label>
        <input
          type="range"
          min="0.1"
          max="1"
          step="0.1"
          value={selectedOverlay.opacity ?? 1}
          onChange={(e) =>
            updateOverlay(selectedOverlay.id, { opacity: parseFloat(e.target.value) })
          }
          className="w-full accent-blue-500"
        />
      </div>

      {/* Position */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm text-gray-300 mb-1">X Position</label>
          <input
            type="number"
            value={Math.round(selectedOverlay.x)}
            onChange={(e) =>
              updateOverlay(selectedOverlay.id, { x: parseInt(e.target.value) || 0 })
            }
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-1">Y Position</label>
          <input
            type="number"
            value={Math.round(selectedOverlay.y)}
            onChange={(e) =>
              updateOverlay(selectedOverlay.id, { y: parseInt(e.target.value) || 0 })
            }
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Size */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Width</label>
          <input
            type="number"
            value={Math.round(selectedOverlay.width)}
            onChange={(e) =>
              updateOverlay(selectedOverlay.id, { width: parseInt(e.target.value) || 100 })
            }
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-300 mb-1">Height</label>
          <input
            type="number"
            value={Math.round(selectedOverlay.height)}
            onChange={(e) =>
              updateOverlay(selectedOverlay.id, { height: parseInt(e.target.value) || 50 })
            }
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Delete Button */}
      <button
        onClick={() => removeOverlay(selectedOverlay.id)}
        className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
      >
        Delete Overlay
      </button>
    </div>
  );
};

export default OverlayEditor;
