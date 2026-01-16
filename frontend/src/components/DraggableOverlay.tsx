import React, { useCallback, useState, useRef, useEffect } from 'react';
import type { Overlay } from '../types';
import { useOverlays } from '../context/OverlayContext';

interface DraggableOverlayProps {
  overlay: Overlay;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const DraggableOverlay: React.FC<DraggableOverlayProps> = ({ overlay, containerRef }) => {
  const { updateOverlay, selectOverlay, selectedOverlayId, removeOverlay } = useOverlays();
  const isSelected = selectedOverlayId === overlay.id;
  
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    selectOverlay(overlay.id);
    
    const rect = overlayRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    setIsDragging(true);
  }, [overlay.id, selectOverlay]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: overlay.width,
      height: overlay.height,
    });
    setIsResizing(true);
  }, [overlay.width, overlay.height]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        const newX = e.clientX - containerRect.left - dragOffset.x;
        const newY = e.clientY - containerRect.top - dragOffset.y;
        
        // Constrain within container
        const maxX = containerRect.width - overlay.width;
        const maxY = containerRect.height - overlay.height;
        
        updateOverlay(overlay.id, {
          x: Math.max(0, Math.min(newX, maxX)),
          y: Math.max(0, Math.min(newY, maxY)),
        });
      }
      
      if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        
        const newWidth = Math.max(50, resizeStart.width + deltaX);
        const newHeight = Math.max(30, resizeStart.height + deltaY);
        
        updateOverlay(overlay.id, {
          width: newWidth,
          height: newHeight,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dragOffset, resizeStart, overlay, updateOverlay, containerRef]);

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    removeOverlay(overlay.id);
  }, [overlay.id, removeOverlay]);

  return (
    <div
      ref={overlayRef}
      className={`absolute cursor-move select-none ${
        isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''
      }`}
      style={{
        left: overlay.x,
        top: overlay.y,
        width: overlay.width,
        height: overlay.height,
        opacity: overlay.opacity ?? 1,
        zIndex: isSelected ? 100 : 10,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Overlay Content */}
      <div className="w-full h-full overflow-hidden rounded">
        {overlay.type === 'text' ? (
          <div
            className="w-full h-full flex items-center justify-center p-2 text-center wrap-break-word"
            style={{
              fontSize: overlay.fontSize || 16,
              color: overlay.fontColor || '#ffffff',
              backgroundColor: overlay.backgroundColor || 'rgba(0, 0, 0, 0.5)',
            }}
          >
            {overlay.content}
          </div>
        ) : (
          <img
            src={overlay.content}
            alt="Overlay"
            className="w-full h-full object-contain"
            draggable={false}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23666"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>';
            }}
          />
        )}
      </div>

      {/* Selection Controls */}
      {isSelected && (
        <>
          {/* Delete Button */}
          <button
            className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white text-xs shadow-lg z-50"
            onClick={handleDelete}
            title="Delete overlay"
          >
            ×
          </button>

          {/* Resize Handle */}
          <div
            className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize rounded-tl"
            onMouseDown={handleResizeMouseDown}
          />
        </>
      )}
    </div>
  );
};

export default DraggableOverlay;
