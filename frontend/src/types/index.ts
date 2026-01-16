export interface Overlay {
  id: string;
  type: 'text' | 'image';
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize?: number;
  fontColor?: string;
  backgroundColor?: string;
  opacity?: number;
}

export interface OverlayState {
  overlays: Overlay[];
  selectedOverlayId: string | null;
  addOverlay: (overlay: Omit<Overlay, 'id'>) => void;
  updateOverlay: (id: string, updates: Partial<Overlay>) => void;
  removeOverlay: (id: string) => void;
  selectOverlay: (id: string | null) => void;
  isLoading?: boolean;
  isApiConnected?: boolean;
}
