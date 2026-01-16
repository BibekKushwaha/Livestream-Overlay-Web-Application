import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Overlay, OverlayState } from '../types';
import { overlayApi } from '../services/api';

const OverlayContext = createContext<OverlayState | undefined>(undefined);

export const OverlayProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApiConnected, setIsApiConnected] = useState(false);

  // Load overlays from API on mount
  useEffect(() => {
    const loadOverlays = async () => {
      setIsLoading(true);
      try {
        const data = await overlayApi.getAll();
        if (data && data.length >= 0) {
          setOverlays(data);
          setIsApiConnected(true);
        }
      } catch (error) {
        console.error('Failed to load overlays from API:', error);
        setIsApiConnected(false);
      } finally {
        setIsLoading(false);
      }
    };
    loadOverlays();
  }, []);

  const addOverlay = useCallback(async (overlay: Omit<Overlay, 'id'>) => {
    // Optimistic update with temporary ID
    const tempId = uuidv4();
    const tempOverlay: Overlay = { ...overlay, id: tempId };
    setOverlays((prev) => [...prev, tempOverlay]);

    if (isApiConnected) {
      try {
        const created = await overlayApi.create(overlay);
        if (created) {
          // Replace temp overlay with server response
          setOverlays((prev) =>
            prev.map((o) => (o.id === tempId ? created : o))
          );
        }
      } catch (error) {
        console.error('Failed to create overlay on server:', error);
      }
    }
  }, [isApiConnected]);

  const updateOverlay = useCallback(async (id: string, updates: Partial<Overlay>) => {
    // Optimistic update
    setOverlays((prev) =>
      prev.map((overlay) =>
        overlay.id === id ? { ...overlay, ...updates } : overlay
      )
    );

    if (isApiConnected) {
      try {
        await overlayApi.update(id, updates);
      } catch (error) {
        console.error('Failed to update overlay on server:', error);
      }
    }
  }, [isApiConnected]);

  const removeOverlay = useCallback(async (id: string) => {
    // Optimistic update
    setOverlays((prev) => prev.filter((overlay) => overlay.id !== id));
    setSelectedOverlayId((prev) => (prev === id ? null : prev));

    if (isApiConnected) {
      try {
        await overlayApi.delete(id);
      } catch (error) {
        console.error('Failed to delete overlay on server:', error);
      }
    }
  }, [isApiConnected]);

  const selectOverlay = useCallback((id: string | null) => {
    setSelectedOverlayId(id);
  }, []);

  return (
    <OverlayContext.Provider
      value={{
        overlays,
        selectedOverlayId,
        addOverlay,
        updateOverlay,
        removeOverlay,
        selectOverlay,
        isLoading,
        isApiConnected,
      }}
    >
      {children}
    </OverlayContext.Provider>
  );
};

export const useOverlays = (): OverlayState & { isLoading?: boolean; isApiConnected?: boolean } => {
  const context = useContext(OverlayContext);
  if (!context) {
    throw new Error('useOverlays must be used within an OverlayProvider');
  }
  return context;
};
