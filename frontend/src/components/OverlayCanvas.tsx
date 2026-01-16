import React, { useRef } from 'react';
import { useOverlays } from '../context/OverlayContext';
import DraggableOverlay from './DraggableOverlay';

interface OverlayCanvasProps {
  children: React.ReactNode;
}

const OverlayCanvas: React.FC<OverlayCanvasProps> = ({ children }) => {
  const { overlays, selectOverlay } = useOverlays();
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).tagName === 'VIDEO') {
      selectOverlay(null);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      onClick={handleCanvasClick}
    >
      {/* Video Player */}
      {children}

      {/* Overlay Layer */}
      <div className="absolute inset-0 pointer-events-none">
        {overlays.map((overlay) => (
          <div key={overlay.id} className="pointer-events-auto">
            <DraggableOverlay overlay={overlay} containerRef={containerRef} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default OverlayCanvas;
