import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';

// El Web Playback SDK no funciona en navegadores móviles: allí se usa Spotify
// Connect (la app de Spotify del propio móvil u otro dispositivo activo).
export const IS_MOBILE = typeof navigator !== 'undefined'
  && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

const SDK_URL = 'https://sdk.scdn.co/spotify-player.js';
const READY_TIMEOUT_MS = 15_000;

// Un único reproductor por pestaña, compartido entre componentes
const shared = {
  status: IS_MOBILE ? 'connect' : 'idle', // idle | loading | ready | connect | error
  deviceId: null,
  player: null,
  error: null,
  listeners: new Set(),
};

function setShared(patch) {
  Object.assign(shared, patch);
  shared.listeners.forEach((fn) => fn({ ...shared }));
}

function loadSdk() {
  return new Promise((resolve) => {
    if (window.Spotify) return resolve();
    window.onSpotifyWebPlaybackSDKReady = () => resolve();
    if (!document.querySelector(`script[src="${SDK_URL}"]`)) {
      const s = document.createElement('script');
      s.src = SDK_URL;
      s.async = true;
      s.onerror = () => setShared({ status: 'error', error: 'No se pudo cargar el reproductor de Spotify.' });
      document.body.appendChild(s);
    }
  });
}

function init() {
  if (shared.status !== 'idle') return;
  setShared({ status: 'loading', error: null });

  const timeout = setTimeout(() => {
    if (shared.status === 'loading') {
      setShared({ status: 'error', error: 'El reproductor de Spotify no responde. Recarga la página.' });
    }
  }, READY_TIMEOUT_MS);

  loadSdk().then(() => {
    const player = new window.Spotify.Player({
      name: 'MelodIQ',
      volume: 0.8,
      getOAuthToken: async (cb) => {
        try {
          const { data } = await axios.get(`${API_BASE}/api/me/token`);
          cb(data.accessToken);
        } catch (e) {
          console.error('[SpotifyPlayer] token request failed', e);
        }
      },
    });

    player.addListener('ready', ({ device_id }) => {
      clearTimeout(timeout);
      setShared({ status: 'ready', deviceId: device_id, player, error: null });
    });
    player.addListener('not_ready', () => {
      setShared({ status: 'loading', deviceId: null });
    });
    const fail = (msg) => ({ message }) => {
      clearTimeout(timeout);
      console.error('[SpotifyPlayer]', message);
      setShared({ status: 'error', error: msg });
    };
    player.addListener('initialization_error', fail('Este navegador no soporta el reproductor de Spotify.'));
    player.addListener('authentication_error', fail('Sesión de Spotify caducada. Vuelve a iniciar sesión.'));
    player.addListener('account_error', fail('Se necesita una cuenta de Spotify Premium para reproducir.'));

    setShared({ player });
    player.connect();
  });
}

/**
 * Estado del reproductor de Spotify.
 * status: 'loading' | 'ready' (Web Playback SDK) | 'connect' (móvil, Spotify Connect) | 'error'
 */
export default function useSpotifyPlayer() {
  const [state, setState] = useState({ ...shared });

  useEffect(() => {
    shared.listeners.add(setState);
    init();
    setState({ ...shared });
    return () => { shared.listeners.delete(setState); };
  }, []);

  return {
    status: state.status,
    deviceId: state.deviceId,
    player: state.player,
    error: state.error,
  };
}
