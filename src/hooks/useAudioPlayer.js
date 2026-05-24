import { useState, useCallback, useRef, useEffect } from 'react';

export default function useAudioPlayer() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [playError, setPlayError] = useState(null);

  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    audio.addEventListener('ended', () => setPlaying(false));
    audio.addEventListener('error', () => {
      setPlaying(false);
      setPlayError('Error al reproducir el audio');
    });

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;

    audio.play().then(() => {
      setPlaying(true);
      setPlayError(null);
    }).catch(() => {
      setPlaying(false);
      setPlayError('No se pudo reproducir el audio');
    });
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setPlaying(false);
  }, []);

  const playFromPosition = useCallback((url, positionMs = 0) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = url;

    const startPlay = () => {
      audio.play().then(() => {
        setPlaying(true);
        setPlayError(null);
      }).catch(() => {
        setPlaying(false);
        setPlayError('No se pudo reproducir el audio');
      });
    };

    if (positionMs > 0) {
      const onMeta = () => {
        audio.removeEventListener('loadedmetadata', onMeta);
        audio.currentTime = positionMs / 1000;
        startPlay();
      };
      audio.addEventListener('loadedmetadata', onMeta);
    } else {
      startPlay();
    }
  }, []);

  return { playing, playError, ready: true, play, pause, stop, playFromPosition };
}
