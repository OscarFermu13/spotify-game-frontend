import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';

const toUser = (d) => ({ id: d.id, name: d.displayName || 'Jugador', displayName: d.displayName, spotifyId: d.spotifyId });

export default function useHomeData() {
  const [user, setUser] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [playlistsLoading, setPlaylistsLoading] = useState(false);
  const [playlistsError, setPlaylistsError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const check = async () => {
      try {
        const meResp = await axios.get(`${API_BASE}/api/me`);
        setUser(toUser(meResp.data));
        setIsAuthenticated(true);

        // Usuarios antiguos (email/contraseña) no tienen Spotify conectado
        if (!meResp.data.spotifyId) return;

        setPlaylistsLoading(true);
        axios.get(`${API_BASE}/api/me/playlists`)
          .then((r) => { setPlaylists(r.data.playlists || []); setPlaylistsError(null); })
          .catch((e) => {
            if (e.response?.status !== 401) {
              setPlaylistsError('No se pudieron cargar tus playlists');
              console.error('[useHomeData] Failed to fetch playlists:', e.response?.data || e.message);
            }
          })
          .finally(() => setPlaylistsLoading(false));
      } catch (e) {
        if (e.response?.status !== 401) {
          console.error('[useHomeData] Auth check failed:', e.response?.data || e.message);
        }
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    };
    check();
  }, []);

  const updateUser = async (displayName) => {
    try {
      const resp = await axios.patch(`${API_BASE}/api/me`, { displayName });
      setUser(toUser(resp.data));
    } catch (e) {
      console.error('[useHomeData] Failed to update user:', e.response?.data || e.message);
      throw e;
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API_BASE}/auth/logout`);
    } catch (e) {
      console.error('[useHomeData] Logout failed:', e.response?.data || e.message);
    }
    setIsAuthenticated(false);
    setUser(null);
    setPlaylists([]);
  };

  return { user, playlists, playlistsLoading, playlistsError, isAuthenticated, authChecking, logout, updateUser };
}
