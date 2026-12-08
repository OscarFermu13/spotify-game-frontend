import { useCallback, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';
import useSpotifyPlayer from './useSpotifyPlayer';

const ERROR_MESSAGES = {
  NO_DEVICE: 'No hay ningún dispositivo de Spotify disponible. Abre la app de Spotify y vuelve a intentarlo.',
  NO_SPOTIFY_TOKEN: 'Sesión de Spotify caducada. Vuelve a iniciar sesión.',
};

const trackUri = (track) => track.uri || `spotify:track:${track.id}`;

export default function useGamePlayback() {
  const { status, deviceId, player, error: playerError } = useSpotifyPlayer();
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [playError, setPlayError] = useState(null);

  const sdkReady = status === 'ready' && !!deviceId;

  /** Reproduce la canción desde positionMs. Devuelve true si empezó a sonar. */
  const playFromPosition = useCallback(async (track, positionMs = 0) => {
    if (status === 'loading') {
      setPlayError('El reproductor todavía se está cargando…');
      return false;
    }
    // Safari/Chrome exigen activar el elemento de audio dentro del gesto del usuario
    if (sdkReady) player?.activateElement?.();

    setLoading(true);
    setPlayError(null);
    try {
      await axios.put(`${API_BASE}/api/spotify/play`, {
        uri: trackUri(track),
        device_id: sdkReady ? deviceId : undefined,
        position_ms: positionMs,
      });
      setPlaying(true);
      return true;
    } catch (e) {
      const code = e.response?.data?.code;
      setPlaying(false);
      setPlayError(ERROR_MESSAGES[code] || e.response?.data?.error || 'No se pudo reproducir. Inténtalo de nuevo.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [status, sdkReady, player, deviceId]);

  const play = useCallback((track) => playFromPosition(track, 0), [playFromPosition]);

  const pause = useCallback(async () => {
    setPlaying(false);
    try {
      if (sdkReady) await player.pause();
      else await axios.put(`${API_BASE}/api/spotify/pause`, {});
    } catch { /* ya estaba pausado */ }
  }, [sdkReady, player]);

  return {
    playing,
    loading,
    playError: playError || (status === 'error' ? playerError : null),
    ready: sdkReady || status === 'connect',
    mode: status,
    play,
    pause,
    stop: pause,
    playFromPosition,
  };
}
