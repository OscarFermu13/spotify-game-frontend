import { describe, it, expect } from 'vitest';
import { stepsFor, clipMsAt, clipStart } from '../../utils/clueSteps';

describe('stepsFor', () => {
    it('incluye las cuatro pistas si hay letra y título alternativo', () => {
        const keys = stepsFor({ lyricLine: 'x', titleHint: 'y' }).map((s) => s.key);
        expect(keys).toEqual(['clip2', 'lyric', 'clip5', 'hint']);
    });

    it('se salta la letra y el título si faltan', () => {
        expect(stepsFor({}).map((s) => s.key)).toEqual(['clip2', 'clip5']);
    });
});

describe('clipMsAt', () => {
    const steps = stepsFor({ lyricLine: 'x', titleHint: 'y' });
    it.each([[0, 2000], [1, 2000], [2, 5000], [3, 5000]])('pista %i → %i ms', (i, ms) => {
        expect(clipMsAt(steps, i)).toBe(ms);
    });
});

describe('clipStart', () => {
    it('usa clipStartMs o el 35 % de la duración', () => {
        expect(clipStart({ clipStartMs: 1234, duration_ms: 100000 })).toBe(1234);
        expect(clipStart({ clipStartMs: 0, duration_ms: 100000 })).toBe(0);
        expect(clipStart({ duration_ms: 100000 })).toBe(35000);
    });
});
