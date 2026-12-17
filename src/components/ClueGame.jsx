import { useEffect, useMemo, useRef, useState } from 'react';
import useGamePlayback from '../hooks/useGamePlayback';
import useGuess from '../hooks/useGuess';
import { isSameTitle } from '../utils/titles';
import TrackCounter from './game/TrackCounter';
import SearchBox from './game/SearchBox';
import { stepsFor, clipMsAt, clipStart, releaseYear } from '../utils/clueSteps';


export default function ClueGame({ tracks, shortSec, longSec, postGameSlot }) {
  const playback = useGamePlayback();
  const guess = useGuess();

  const [index, setIndex] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [wrongGuesses, setWrongGuesses] = useState([]);
  const [result, setResult] = useState(null); // { correct, atStep }
  const [results, setResults] = useState([]);
  const [finished, setFinished] = useState(false);

  const current = tracks[index];
  const steps = useMemo(() => stepsFor(current, { shortSec, longSec }), [current, shortSec, longSec]);
  const step = steps[stepIdx];
  // Fragmento más largo desbloqueado hasta ahora
  const clipMs = clipMsAt(steps, stepIdx);

  // Pausar si se cambia de pestaña
  const pauseRef = useRef(playback.pause);
  pauseRef.current = playback.pause;
  useEffect(() => {
    const onHide = () => { if (document.hidden) pauseRef.current(); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const playClip = (ms = clipMs) => playback.playSnippet(current, clipStart(current), ms);

  const finishTrack = (correct) => {
    const r = { correct, atStep: correct ? stepIdx : null };
    setResult(r);
    setResults((prev) => [...prev, { track: current, ...r, steps: steps.length }]);
    guess.closeGuess();
    // Revelar: suena la canción desde el fragmento
    playback.playFromPosition(current, clipStart(current));
  };

  const advance = () => {
    guess.closeGuess();
    if (stepIdx + 1 >= steps.length) {
      finishTrack(false);
      return;
    }
    const next = stepIdx + 1;
    setStepIdx(next);
    // Al desbloquear un fragmento más largo, suena directamente
    if (steps[next].clipMs) playback.playSnippet(current, clipStart(current), steps[next].clipMs);
  };

  const handleSelectGuess = (selected) => {
    if (isSameTitle(selected.title, current.name)) {
      finishTrack(true);
    } else {
      setWrongGuesses((prev) => [...prev, { step: stepIdx, title: selected.title, artist: selected.artist?.name }]);
      advance();
    }
  };

  const handleNext = () => {
    playback.stop();
    guess.closeGuess();
    setStepIdx(0);
    setWrongGuesses([]);
    setResult(null);
    if (index + 1 < tracks.length) setIndex((i) => i + 1);
    else setFinished(true);
  };

  // ── Resumen ────────────────────────────────────────────────────────────────
  if (finished) {
    const guessed = results.filter((r) => r.correct).length;
    return (
      <div>
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 text-center mb-6">
          <div className="text-3xl font-black text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            {guessed}/{results.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">canciones acertadas</div>
        </div>
        <div className="space-y-2">
          {results.map((r, i) => (
            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${r.correct ? 'border-green-500/40 bg-green-500/10' : 'border-red-500/40 bg-red-500/10'}`}>
              {r.track.album?.cover_small
                ? <img src={r.track.album.cover_small} alt="" className="w-10 h-10 rounded-lg" />
                : <div className="w-10 h-10 rounded-lg bg-slate-800" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate">{r.track.name}</p>
                <p className="text-xs text-slate-500 truncate">{r.track.artists}</p>
              </div>
              <span className={`text-xs font-semibold ${r.correct ? 'text-green-400' : 'text-red-400'}`}>
                {r.correct ? `Pista ${r.atStep + 1}/${r.steps}` : 'No acertada'}
              </span>
            </div>
          ))}
        </div>
        {postGameSlot && <div className="mt-6">{postGameSlot}</div>}
      </div>
    );
  }

  // ── Partida ────────────────────────────────────────────────────────────────
  return (
    <div>
      <TrackCounter index={index} total={tracks.length} />

      {playback.mode === 'loading' && !playback.playError && (
        <div className="mb-5 px-4 py-3 bg-slate-800/60 border border-slate-700 text-slate-400 rounded-xl text-sm text-center">
          Conectando con Spotify…
        </div>
      )}
      {playback.playError && (
        <div className="mb-5 px-4 py-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm text-center">
          {playback.playError}
        </div>
      )}

      {releaseYear(current) && (
        <div className="flex justify-center mb-5">
          <span className="px-4 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold tabular-nums">
            📅 {releaseYear(current)}
          </span>
        </div>
      )}

      {/* Pistas */}
      <ol className="space-y-2 mb-6">
        {steps.map((s, i) => {
          const revealed = i <= stepIdx || !!result;
          const active = i === stepIdx && !result;
          const wrong = wrongGuesses.find((w) => w.step === i);
          return (
            <li key={s.key}
              className={`rounded-xl border px-4 py-3 transition ${active ? 'border-green-500/50 bg-green-500/5' : revealed ? 'border-slate-700 bg-slate-800/40' : 'border-slate-800 bg-slate-900/40 opacity-50'}`}>
              <div className="flex items-center gap-3">
                <span className="text-lg">{revealed ? s.icon : '🔒'}</span>
                <span className="text-xs text-slate-500 shrink-0">Pista {i + 1}</span>
                <span className="text-sm text-slate-300">{s.label}</span>
              </div>
              {revealed && s.key === 'lyric' && (
                <p className="mt-2 ml-9 text-lg text-amber-200 italic">«{current.lyricLine}»</p>
              )}
              {revealed && s.key === 'hint' && (
                <p className="mt-2 ml-9 text-lg text-amber-200 font-semibold">{current.titleHint}</p>
              )}
              {wrong && (
                <p className="mt-1.5 ml-9 text-xs text-red-400">✗ {wrong.title}{wrong.artist ? ` — ${wrong.artist}` : ''}</p>
              )}
            </li>
          );
        })}
      </ol>

      {!result && (
        <>
          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={() => playClip()} disabled={playback.loading || playback.mode === 'loading'}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl transition disabled:opacity-40">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M8 5v14l11-7z" /></svg>
              {playback.loading ? 'Cargando…' : `Escuchar ${clipMs / 1000} s`}
            </button>
            <button onClick={() => guess.openGuess()}
              className={`px-5 py-2.5 font-bold rounded-xl transition ${guess.guessing ? 'bg-slate-700 border border-slate-600 text-slate-300' : 'bg-white hover:bg-slate-100 text-slate-900'}`}>
              {guess.guessing ? 'Cancelar' : 'Adivinar'}
            </button>
            <button onClick={advance}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold rounded-xl transition">
              {stepIdx + 1 < steps.length ? 'Siguiente pista →' : 'Rendirse'}
            </button>
          </div>

          {guess.guessing && (
            <SearchBox
              searchTerm={guess.searchTerm}
              onChange={guess.setSearchTerm}
              results={guess.searchResults}
              onSelect={handleSelectGuess}
            />
          )}
          <p className="text-center text-xs text-slate-600 mt-4">
            Un intento por pista · {step?.label}
          </p>
        </>
      )}

      {result && (
        <div className={`mt-2 rounded-2xl border p-6 text-center ${result.correct ? 'bg-green-500/20 border-green-500/50' : 'bg-red-500/20 border-red-500/50'}`}>
          <div className="text-4xl mb-3">{result.correct ? '✅' : '❌'}</div>
          <p className={`text-lg font-black mb-1 ${result.correct ? 'text-green-400' : 'text-red-400'}`} style={{ fontFamily: "'Syne', sans-serif" }}>
            {result.correct ? `¡Acertada con la pista ${result.atStep + 1}!` : 'No acertada'}
          </p>
          <p className="text-sm text-slate-400 mb-4">
            <span className="text-slate-100 font-semibold">{current.name}</span>
            <span className="text-slate-500"> — {current.artists}</span>
          </p>
          {current.album?.cover_medium && (
            <img src={current.album.cover_medium} alt={current.name}
              className="mx-auto mb-5 w-32 h-32 rounded-2xl shadow-xl border border-slate-700" />
          )}
          <button onClick={handleNext} className="px-6 py-2.5 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-xl transition">
            {index + 1 < tracks.length ? 'Siguiente canción →' : 'Ver resumen'}
          </button>
        </div>
      )}
    </div>
  );
}
