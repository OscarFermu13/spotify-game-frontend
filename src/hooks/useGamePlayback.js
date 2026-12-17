import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';
import useSpotifyPlayer from './useSpotifyPlayer';

const ERROR_MESSAGES = {
  NO_DEVICE: 'No hay ningún dispositivo de Spotify disponible. Abre la app de Spotify y vuelve a intentarlo.',
  NO_SPOTIFY_TOKEN: 'Sesión de Spotify caducada. Vuelve a iniciar sesión.',
};

// Cuánto esperamos como mucho a que el SDK confirme que la canción suena
const START_WAIT_MS = 3000;
// Sin SDK (Spotify Connect en móvil) no sabemos cuándo empieza: margen aproximado
const CONNECT_LATENCY_MS = 400;

const trackUri = (track) => track.uri || `spotify:track:${track.id}`;

export default function useGamePlayback() {
  const { status, deviceId, player, error: playerError } = useSpotifyPlayer();
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [playError, setPlayError] = useState(null);
  // Fragmento en curso: un número que cambia anula los temporizadores anteriores
  const snippet = useRef({ id: 0, timer: null });

  const sdkReady = status === 'ready' && !!deviceId;

  const cancelSnippet = useCallback(() => {
    snippet.current.id += 1;
    clearTimeout(snippet.current.timer);
  }, []);

  useEffect(() => cancelSnippet, [cancelSnippet]);

  /** Reproduce la canción desde positionMs. Devuelve true si empezó a sonar. */
  const startPlayback = useCallback(async (track, positionMs = 0) => {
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

  const pausePlayback = useCallback(async () => {
    setPlaying(false);
    try {
      if (sdkReady) await player.pause();
      else await axios.put(`${API_BASE}/api/spotify/pause`, {});
    } catch { /* ya estaba pausado */ }
  }, [sdkReady, player]);

  const playFromPosition = useCallback((track, positionMs = 0) => {
    cancelSnippet();
    return startPlayback(track, positionMs);
  }, [cancelSnippet, startPlayback]);

  const play = useCallback((track) => playFromPosition(track, 0), [playFromPosition]);

  const pause = useCallback(() => {
    cancelSnippet();
    return pausePlayback();
  }, [cancelSnippet, pausePlayback]);

  /**
   * Reproduce sólo durationMs a partir de startMs. Con el SDK espera a que el audio
   * avance de verdad antes de contar, para que el fragmento dure lo que debe.
   */
  const playSnippet = useCallback(async (track, startMs, durationMs) => {
    cancelSnippet();
    const id = snippet.current.id;
    const ok = await startPlayback(track, startMs);
    if (!ok || id !== snippet.current.id) return ok;

    const stopAfter = (ms) => {
      snippet.current.timer = setTimeout(() => {
        if (id === snippet.current.id) pausePlayback();
      }, Math.max(0, ms));
    };

    if (!sdkReady || !player?.getCurrentState) {
      stopAfter(durationMs + CONNECT_LATENCY_MS);
      return true;
    }

    const waitStart = Date.now();
    const check = async () => {
      if (id !== snippet.current.id) return;
      const state = await player.getCurrentState().catch(() => null);
      const elapsed = state && !state.paused ? state.position - startMs : -1;
      if (elapsed > 30) return stopAfter(durationMs - elapsed);
      if (Date.now() - waitStart > START_WAIT_MS) return stopAfter(durationMs);
      snippet.current.timer = setTimeout(check, 40);
    };
    check();
    return true;
  }, [cancelSnippet, startPlayback, pausePlayback, sdkReady, player]);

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
    playSnippet,
  };
}
