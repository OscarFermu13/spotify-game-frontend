// Orden de las pistas del modo "pistas". Las que no existen para una canción
// (sin letra, sin título alternativo) se saltan.
export const STEPS = [
  { key: 'clip2', icon: '🎧', label: 'Fragmento de 2 segundos', clipMs: 2000 },
  { key: 'lyric', icon: '📝', label: 'Una frase de la letra', available: (t) => !!t.lyricLine },
  { key: 'clip5', icon: '🎧', label: 'Fragmento de 5 segundos', clipMs: 5000 },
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
