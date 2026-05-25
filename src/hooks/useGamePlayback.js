import { useCallback } from 'react';
import useAudioPlayer from './useAudioPlayer';

export default function useGamePlayback() {
  const audio = useAudioPlayer();

  const play = useCallback((track) => {
    audio.playFromPosition(track.previewUrl, 0);
  }, [audio]);

  const pause = useCallback(() => {
    audio.pause();
  }, [audio]);

  const stop = useCallback(() => {
    audio.stop();
  }, [audio]);

  const playFromPosition = useCallback((url, positionMs) => {
    audio.playFromPosition(url, positionMs);
  }, [audio]);

  return {
    playing: audio.playing,
    loading: audio.loading,
    playError: audio.playError,
    ready: audio.ready,
    play,
    pause,
    stop,
    playFromPosition,
  };
}
