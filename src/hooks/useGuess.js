import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE } from '../config/env';

export default function useGuess() {
  const [guessing, setGuessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (searchTerm.length <= 2) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/spotify/search`, {
          params: { q: searchTerm },
        });
        const items = (data.data || []).map((item) => ({
          id: item.id,
          title: item.title,
          artist: { name: item.artist?.name || 'Unknown' },
          album: { cover_medium: item.album?.cover_medium },
        }));
        setSearchResults(items);
      } catch (_) { }
    }, 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const openGuess = useCallback((onPause) => {
    if (guessing) { setGuessing(false); return; }
    onPause?.();
    setGuessing(true);
  }, [guessing]);

  const closeGuess = useCallback(() => {
    setGuessing(false);
    setSearchTerm('');
    setSearchResults([]);
  }, []);

  return {
    guessing, setGuessing,
    searchTerm, setSearchTerm,
    searchResults,
    openGuess, closeGuess,
  };
}