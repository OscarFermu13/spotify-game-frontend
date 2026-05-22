import { useState, useEffect, useCallback } from 'react';

export default function useGuess() {
  const [guessing, setGuessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    if (searchTerm.length <= 2) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.deezer.com/search?q=${encodeURIComponent(searchTerm)}&type=track&limit=5`
        );
        const body = await res.json();
        const items = (body.data || []).map((item) => ({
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