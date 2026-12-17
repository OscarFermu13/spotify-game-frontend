// Misma limpieza que el backend: "Bohemian Rhapsody - Remastered 2011" → "bohemian rhapsody"
const SUFFIX_RE = /\s+-\s+.*(remaster|version|versión|live|en vivo|edit|mix|mono|stereo|acoustic|acústic|radio|from|feat|deluxe|bonus|single|demo|instrumental).*$/i;
const PAREN_RE = /\s*[([](?:feat\.?|ft\.?|with|con|remaster|remastered|\d{4} remaster|live|en vivo|radio edit|versión|version|from)[^)\]]*[)\]]/gi;

export function cleanTitle(title) {
  if (!title) return '';
  return title.replace(PAREN_RE, '').replace(SUFFIX_RE, '').trim() || title.trim();
}

export function normalizeTitle(title) {
  return cleanTitle(title)
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim();
}

/** ¿El título elegido es la misma canción? Ignora versiones, remasters y "feat." */
export function isSameTitle(guess, answer) {
  return normalizeTitle(guess) === normalizeTitle(answer);
}
