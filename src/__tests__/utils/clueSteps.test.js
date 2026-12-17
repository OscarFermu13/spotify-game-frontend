import { describe, it, expect } from 'vitest';
import { stepsFor, clipsError, clipMsAt, clipStart, releaseYear } from '../../utils/clueSteps';

describe('stepsFor', () => {
    it('incluye las cuatro pistas si hay letra y título alternativo', () => {
        const keys = stepsFor({ lyricLine: 'x', titleHint: 'y' }).map((s) => s.key);
        expect(keys).toEqual(['clipShort', 'lyric', 'clipLong', 'hint']);
    });

    it('se salta la letra y el título si faltan', () => {
        expect(stepsFor({}).map((s) => s.key)).toEqual(['clipShort', 'clipLong']);
    });
});

describe('duración de los fragmentos', () => {
    it('usa la duración elegida para la partida', () => {
        const steps = stepsFor({}, { shortSec: 1, longSec: 15 });
        expect(steps.map((s) => s.clipMs)).toEqual([1000, 15000]);
        expect(steps.map((s) => s.label)).toEqual(['Fragmento de 1 segundo', 'Fragmento de 15 segundos']);
    });

    it('clipsError acepta duraciones válidas y rechaza el resto', () => {
        expect(clipsError({ shortSec: 2, longSec: 30 })).toBeNull();
        for (const [shortSec, longSec] of [[0, 10], [5, 31], [10, 5], [5, 5], [2.5, 10], [NaN, 10]]) {
            expect(clipsError({ shortSec, longSec })).toEqual(expect.any(String));
        }
    });
});

describe('clipMsAt', () => {
    const steps = stepsFor({ lyricLine: 'x', titleHint: 'y' });
    it.each([[0, 5000], [1, 5000], [2, 10000], [3, 10000]])('pista %i → %i ms', (i, ms) => {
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

describe('releaseYear', () => {
    it('saca el año de release_date', () => {
        expect(releaseYear({ album: { release_date: '1975-10-31' } })).toBe('1975');
        expect(releaseYear({ album: { release_date: '1991' } })).toBe('1991');
    });

    it('devuelve null si no hay fecha válida', () => {
        expect(releaseYear({ album: {} })).toBeNull();
        expect(releaseYear({})).toBeNull();
        expect(releaseYear({ album: { release_date: '0000-00-00' } })).toBeNull();
    });
});
