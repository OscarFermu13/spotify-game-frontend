import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';

export default function useHomeData() {
  const [user, setUser] = useState(null);
  const [daily, setDaily] = useState(null);
  const [packs, setPacks] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const check = async () => {
      try {
        const meResp = await axios.get(`${API_BASE}/api/me`);
        setUser({ name: meResp.data.displayName || meResp.data.email });
        setIsAuthenticated(true);

        axios.get(`${API_BASE}/api/daily`)
          .then((r) => setDaily(r.data))
          .catch((e) => {
            if (e.response?.status !== 401) {
              console.error('[useHomeData] Failed to fetch daily:', e.response?.data || e.message);
            }
          });

        axios.get(`${API_BASE}/api/packs`)
          .then((r) => setPacks(r.data))
          .catch((e) => {
            if (e.response?.status !== 401) {
              console.error('[useHomeData] Failed to fetch packs:', e.response?.data || e.message);
            }
          });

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

  const logout = async () => {
    try {
      await axios.post(`${API_BASE}/auth/logout`);
    } catch (e) {
      console.error('[useHomeData] Logout failed:', e.response?.data || e.message);
    }
    setIsAuthenticated(false);
    setUser(null);
    setDaily(null);
    setPacks([]);
  };

  return { user, daily, packs, isAuthenticated, authChecking, logout };
}