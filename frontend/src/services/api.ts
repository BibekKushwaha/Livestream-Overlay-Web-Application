import type { Overlay } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Overlay API Service
 */
export const overlayApi = {
  /**
   * Get all overlays
   */
  async getAll(): Promise<Overlay[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/overlays`);
      const result: ApiResponse<Overlay[]> = await response.json();
      
      if (result.success && result.data) {
        return result.data;
      }
      throw new Error(result.error || 'Failed to fetch overlays');
    } catch (error) {
      console.error('Error fetching overlays:', error);
      return [];
    }
  },

  /**
   * Create a new overlay
   */
  async create(overlay: Omit<Overlay, 'id'>): Promise<Overlay | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/overlays`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(overlay),
      });
      const result: ApiResponse<Overlay> = await response.json();
      
      if (result.success && result.data) {
        return result.data;
      }
      throw new Error(result.error || 'Failed to create overlay');
    } catch (error) {
      console.error('Error creating overlay:', error);
      return null;
    }
  },

  /**
   * Update an existing overlay
   */
  async update(id: string, updates: Partial<Overlay>): Promise<Overlay | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/overlays/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      const result: ApiResponse<Overlay> = await response.json();
      
      if (result.success && result.data) {
        return result.data;
      }
      throw new Error(result.error || 'Failed to update overlay');
    } catch (error) {
      console.error('Error updating overlay:', error);
      return null;
    }
  },

  /**
   * Delete an overlay
   */
  async delete(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/overlays/${id}`, {
        method: 'DELETE',
      });
      const result: ApiResponse<void> = await response.json();
      
      return result.success;
    } catch (error) {
      console.error('Error deleting overlay:', error);
      return false;
    }
  },
};

/**
 * Health check API
 */
export const healthApi = {
  async check(): Promise<{ status: string; database: string } | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return await response.json();
    } catch (error) {
      console.error('Health check failed:', error);
      return null;
    }
  },
};

/**
 * Stream control API (RTSP -> HLS)
 */
export const streamApi = {
  async start(rtspUrl: string): Promise<{ rtspUrl: string; hlsUrl: string; pid?: number } | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/stream/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rtspUrl }),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        return { rtspUrl: result.rtspUrl, hlsUrl: result.hlsUrl, pid: result.pid };
      }
      throw new Error(result.error || 'Failed to start stream');
    } catch (error) {
      console.error('Stream start failed:', error);
      return null;
    }
  },

  async stop(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/stream/stop`, { method: 'POST' });
      const result = await response.json();
      return !!result.success;
    } catch (error) {
      console.error('Stream stop failed:', error);
      return false;
    }
  },

  async status(): Promise<{ running: boolean; rtspUrl?: string; hlsUrl?: string; pid?: number } | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/stream/status`);
      return await response.json();
    } catch (error) {
      console.error('Stream status failed:', error);
      return null;
    }
  },
};
