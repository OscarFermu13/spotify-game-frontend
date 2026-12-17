import { useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';

export default function useCreateSession() {
  const [creating, setCreating] = useState(false);

  const createSession = async ({ playlistUrl, count, penalty, mode = 'classic', onSuccess, onError }) => {
    if (!playlistUrl) { onError?.('Elige o pega una playlist.'); return; }
    setCreating(true);
    try {
      const resp = await axios.post(`${API_BASE}/api/session/create`, {
        playlistUrl,
        isPublic: true,
        count,
        penalty,
        mode,
      });
      onSuccess?.(resp.data.sessionId);
    } catch (e) {
      onError?.(e.response?.data?.error || 'No se pudo crear la sesión.');
    } finally {
      setCreating(false);
    }
  };

  return { creating, createSession };
}
