// Orden de las pistas del modo "pistas". Las que no existen para una canción
// (sin letra, sin título alternativo) se saltan.
export const STEPS = [
  { key: 'clipShort', icon: '🎧', label: 'Fragmento de 5 segundos', clipMs: 5000 },
  { key: 'lyric', icon: '📝', label: 'Una frase de la letra', available: (t) => !!t.lyricLine },
  { key: 'clipLong', icon: '🎧', label: 'Fragmento de 10 segundos', clipMs: 10000 },
  { key: 'hint', icon: '🔀', label: 'El título, con otras palabras', available: (t) => !!t.titleHint },
];

export function stepsFor(track) {
  return STEPS.filter((s) => !s.available || s.available(track));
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
