import React from 'react';
import { useOverlays } from '../context/OverlayContext';

const OverlayList: React.FC = () => {
  const { overlays, selectedOverlayId, selectOverlay, removeOverlay } = useOverlays();

  if (overlays.length === 0) {
    return (
      <div className="p-4 bg-gray-800 rounded-lg">
        <p className="text-gray-400 text-center text-sm">No overlays yet. Add one using the toolbar above.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden">
      <h3 className="px-4 py-3 text-sm font-semibold text-gray-300 bg-gray-700">
        Overlays ({overlays.length})
      </h3>
      <ul className="divide-y divide-gray-700">
        {overlays.map((overlay, index) => (
          <li
            key={overlay.id}
            className={`flex items-center justify-between px-4 py-3 cursor-pointer transition-colors ${
              selectedOverlayId === overlay.id
                ? 'bg-blue-900/50'
                : 'hover:bg-gray-700/50'
            }`}
            onClick={() => selectOverlay(overlay.id)}
          >
            <div className="flex items-center gap-3 min-w-0">
              {/* Type Icon */}
              <div className="shrink-0">
                {overlay.type === 'text' ? (
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )}
              </div>
              
              {/* Content Preview */}
              <div className="min-w-0">
                <p className="text-sm text-white truncate">
                  {overlay.type === 'text' 
                    ? overlay.content.slice(0, 25) + (overlay.content.length > 25 ? '...' : '')
                    : `Image ${index + 1}`
                  }
                </p>
                <p className="text-xs text-gray-400">
                  {Math.round(overlay.width)} × {Math.round(overlay.height)}px
                </p>
              </div>
            </div>

            {/* Delete Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeOverlay(overlay.id);
              }}
              className="shrink-0 p-1 text-gray-400 hover:text-red-400 transition-colors"
              title="Delete overlay"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default OverlayList;
