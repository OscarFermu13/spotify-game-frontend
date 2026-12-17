import { describe, it, expect } from 'vitest';
import { isSameTitle, normalizeTitle } from '../../utils/titles';

describe('isSameTitle', () => {
    it.each([
        ['Bohemian Rhapsody', 'Bohemian Rhapsody - Remastered 2011'],
        ['Despacito', 'Despacito (feat. Daddy Yankee)'],
        ['corazon espinado', 'Corazón Espinado'],
        ['Mr Brightside', 'Mr. Brightside'],
    ])('%s ≈ %s', (a, b) => {
        expect(isSameTitle(a, b)).toBe(true);
    });

    it('distingue canciones distintas', () => {
        expect(isSameTitle('Despacito', 'Échame la culpa')).toBe(false);
        expect(isSameTitle('', 'Algo')).toBe(false);
    });
});

describe('normalizeTitle', () => {
    it('quita tildes, signos y sufijos de versión', () => {
        expect(normalizeTitle('¡Corazón Partío! - En Vivo')).toBe('corazon partio');
    });
});
