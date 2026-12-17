export const DEFAULT_CLIPS = { shortSec: 5, longSec: 10 };
export const MAX_CLIP_SEC = 30; // mismo límite que el backend

/** Mensaje de error si las duraciones no son válidas, o null. */
export function clipsError({ shortSec, longSec }) {
  const ok = (n) => Number.isInteger(n) && n >= 1 && n <= MAX_CLIP_SEC;
  if (!ok(shortSec) || !ok(longSec)) return `Los fragmentos deben durar entre 1 y ${MAX_CLIP_SEC} segundos, sin decimales.`;
  if (shortSec >= longSec) return 'El segundo fragmento debe ser más largo que el primero.';
  return null;
}

const clipStep = (key, sec) => ({
  key, icon: '🎧', label: `Fragmento de ${sec} ${sec === 1 ? 'segundo' : 'segundos'}`, clipMs: sec * 1000,
});

// Orden de las pistas del modo "pistas". Las que no existen para una canción
// (sin letra, sin título alternativo) se saltan.
const buildSteps = ({ shortSec, longSec }) => [
  clipStep('clipShort', shortSec),
  { key: 'lyric', icon: '📝', label: 'Una frase de la letra', available: (t) => !!t.lyricLine },
  clipStep('clipLong', longSec),
  { key: 'hint', icon: '🔀', label: 'El título, con otras palabras', available: (t) => !!t.titleHint },
];

export function stepsFor(track, clips = DEFAULT_CLIPS) {
  return buildSteps(clips).filter((s) => !s.available || s.available(track));
}

/** Duración del fragmento más largo desbloqueado hasta la pista stepIdx. */
export function clipMsAt(steps, stepIdx) {
  return Math.max(0, ...steps.slice(0, stepIdx + 1).map((s) => s.clipMs || 0));
}

export const clipStart = (t) => t.clipStartMs ?? Math.floor((t.duration_ms || 0) * 0.35);

/** Año de lanzamiento a partir de album.release_date ("1975-10-31" → "1975"). */
export function releaseYear(track) {
  const y = track?.album?.release_date?.slice(0, 4);
  // Spotify devuelve "0000" cuando no conoce la fecha
  return /^\d{4}$/.test(y || '') && Number(y) >= 1900 ? y : null;
}
