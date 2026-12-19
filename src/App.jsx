import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EqBars from './components/EqBars';
import SectionLabel from './components/app/SectionLabel';
import PlaylistCard from './components/app/PlaylistCard';
import SpotifyLoginButton from './components/SpotifyLoginButton';
import { spotifyLoginUrl } from './utils/spotifyLogin';
import { DEFAULT_CLIPS, MAX_CLIP_SEC, clipsError } from './utils/clueSteps';
import useHomeData from './hooks/useHomeData';
import useCreateSession from './hooks/useCreateSession';

const LOGIN_ERRORS = {
  access_denied: 'Has cancelado el inicio de sesión con Spotify.',
  auth_failed: 'No se pudo iniciar sesión con Spotify. Comprueba que tu cuenta está añadida a la app en el dashboard de Spotify.',
};

const selectCls = "w-full px-3 py-2.5 rounded-xl border border-slate-800 bg-slate-800/50 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/40 transition disabled:opacity-50";
const inputCls = "w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-800/50 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/40 transition disabled:opacity-50";

export default function App() {
  const navigate = useNavigate();
  const { user, playlists, playlistsLoading, playlistsError, isAuthenticated, authChecking, logout, updateUser } = useHomeData();
  const { creating, createSession } = useCreateSession();
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [count, setCount] = useState(10);
  const [penalty, setPenalty] = useState(5);
  const [mode, setMode] = useState('classic');
  // Texto de los inputs, para poder borrarlos mientras se escribe
  const [shortSec, setShortSec] = useState(String(DEFAULT_CLIPS.shortSec));
  const [longSec, setLongSec] = useState(String(DEFAULT_CLIPS.longSec));
  const [createError, setCreateError] = useState(null);
  const loginErrorCode = new URLSearchParams(window.location.search).get('login_error');
  const loginError = loginErrorCode ? (LOGIN_ERRORS[loginErrorCode] || LOGIN_ERRORS.auth_failed) : null;
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const [joinInput, setJoinInput] = useState('');

  const handleCreateSession = () => {
    const clips = { shortSec: Number(shortSec), longSec: Number(longSec) };
    const invalidClips = mode === 'clues' ? clipsError(clips) : null;
    setCreateError(invalidClips);
    if (invalidClips) return;
    createSession({
      playlistUrl: selectedPlaylist?.url || playlistUrl.trim(),
      count,
      penalty,
      mode,
      clips,
      onSuccess: (sessionId) => navigate(`/session/${sessionId}`),
      onError: setCreateError,
    });
  };

  const joinSession = () => {
    const s = joinInput.trim();
    if (s) navigate(`/session/${s}`);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap'); @keyframes eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}`}</style>
        <div className="flex items-center gap-3"><EqBars /><span className="text-slate-400 text-sm">Cargando…</span></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap'); @keyframes eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}`}</style>
      <div className="fixed inset-0 pointer-events-none opacity-[0.015]"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")" }}
      />

      <div className="relative max-w-3xl mx-auto px-6 py-8 pb-16">

        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <EqBars />
            <div>
              <h1 className="text-xl font-black text-white tracking-tight leading-none" style={{ fontFamily: "'Syne', sans-serif" }}>
                Melod<span className="text-green-400">IQ</span>
              </h1>
              <p className="text-slate-600 text-xs mt-0.5">Adivina canciones. Reta a tus amigos.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {editingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          updateUser(nameInput);
                          setEditingName(false);
                        }
                        if (e.key === 'Escape') setEditingName(false);
                      }}
                      className="w-32 px-2 py-1 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/40"
                      autoFocus
                      onBlur={() => setEditingName(false)}
                    />
                  </div>
                ) : (
                  <button onClick={() => { setNameInput(user?.displayName || user?.name || ''); setEditingName(true); }}
                    className="text-sm text-slate-200 font-medium hover:text-green-400 transition">
                    {user?.name}
                  </button>
                )}
                <a href={spotifyLoginUrl(true)} className="text-xs text-slate-600 hover:text-slate-400 transition">Cambiar cuenta</a>
                <button onClick={logout} className="text-xs text-slate-600 hover:text-slate-400 transition">Salir</button>
              </>
            ) : (
              <SpotifyLoginButton />
            )}
          </div>
        </header>

        {loginError && (
          <div className="mb-8 px-4 py-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm text-center">
            {loginError}
          </div>
        )}

        {/* Nueva partida */}
        {isAuthenticated && (
          <section className="mb-10">
            <SectionLabel>Nueva partida</SectionLabel>
            <div className="space-y-3">
              {playlistsLoading && <p className="text-sm text-slate-500">Cargando tus playlists…</p>}
              {playlistsError && <p className="text-sm text-red-400">{playlistsError}</p>}
              {!user?.spotifyId && (
                <p className="text-sm text-slate-400">
                  Tu cuenta no está conectada a Spotify. <a href={spotifyLoginUrl()} className="text-green-500 underline underline-offset-2">Conectar</a>
                </p>
              )}
              {playlists.length > 0 && (
                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-0.5">
                  {playlists.map((pl) => (
                    <PlaylistCard key={pl.id} pl={pl} selected={selectedPlaylist?.id === pl.id}
                      onClick={() => { setSelectedPlaylist(pl); setPlaylistUrl(''); setCreateError(null); }} />
                  ))}
                </div>
              )}
              <input value={playlistUrl}
                onChange={(e) => { setPlaylistUrl(e.target.value); setSelectedPlaylist(null); setCreateError(null); }}
                disabled={creating} className={inputCls}
                placeholder="O pega la URL de una playlist tuya de Spotify…" />
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'classic', title: '⏱️ Clásico', desc: 'Contra el reloj, con penalizaciones' },
                  { value: 'clues', title: '🧩 Pistas', desc: 'Año · fragmento → letra → fragmento más largo → título con otras palabras' },
                ].map((m) => (
                  <button key={m.value} type="button" onClick={() => setMode(m.value)} disabled={creating}
                    className={`text-left p-3 rounded-xl border transition ${mode === m.value ? 'border-green-500/50 bg-green-500/10' : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'}`}>
                    <p className={`text-sm font-semibold ${mode === m.value ? 'text-green-300' : 'text-slate-200'}`}>{m.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>
              <div className={`grid gap-3 ${mode === 'classic' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`}>
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 ml-1">Canciones</label>
                  <select value={count} onChange={(e) => setCount(Number(e.target.value))} disabled={creating} className={selectCls}>
                    {[3, 5, 10, 15, 20, 30, 40, 50].map((n) => <option key={n} value={n}>{n} canciones</option>)}
                  </select>
                </div>
                {mode === 'classic' && (
                <div>
                  <label className="block text-xs text-slate-500 mb-1.5 ml-1">Penalización</label>
                  <div className="relative">
                    <input type="number" min="0" max="60" value={penalty}
                      onChange={(e) => setPenalty(Number(e.target.value))}
                      disabled={creating} className={inputCls} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-600 pointer-events-none">seg</span>
                  </div>
                </div>
                )}
                {mode === 'clues' && [
                  { id: 'clip-short', label: 'Primer fragmento', value: shortSec, set: setShortSec },
                  { id: 'clip-long', label: 'Segundo fragmento', value: longSec, set: setLongSec },
                ].map((f) => (
                  <div key={f.id}>
                    <label htmlFor={f.id} className="block text-xs text-slate-500 mb-1.5 ml-1">{f.label}</label>
                    <div className="relative">
                      <input id={f.id} type="number" min="1" max={MAX_CLIP_SEC} step="1" value={f.value}
                        onChange={(e) => { f.set(e.target.value); setCreateError(null); }}
                        disabled={creating} className={inputCls} />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-600 pointer-events-none">seg</span>
                    </div>
                  </div>
                ))}
              </div>
              {createError && <p className="text-sm text-red-400">{createError}</p>}
              <button onClick={handleCreateSession}
                disabled={creating || (!selectedPlaylist && !playlistUrl.trim())}
                className="w-full py-3 bg-green-500 hover:bg-green-400 disabled:bg-slate-800 disabled:text-slate-600 text-black font-bold rounded-xl transition disabled:cursor-not-allowed text-sm">
                {creating ? (mode === 'clues' ? 'Preparando pistas…' : 'Creando partida…') : 'Jugar →'}
              </button>
            </div>
          </section>
        )}

        {/* Unirse a sesión */}
        <section className="mb-10">
          <SectionLabel>Unirse a sesión</SectionLabel>
          <div className="flex gap-2">
            <input value={joinInput} onChange={(e) => setJoinInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && joinSession()}
              placeholder="ID de sesión…" className={inputCls} />
            <button onClick={joinSession} disabled={!joinInput.trim() || !isAuthenticated}
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 text-sm font-semibold rounded-xl transition">
              Jugar
            </button>
          </div>
          {!isAuthenticated && (
            <p className="text-xs text-slate-600 mt-2 ml-1">
              <a href={spotifyLoginUrl()} className="text-green-500 hover:text-green-400 underline underline-offset-2 transition">
                Conecta Spotify
              </a>{' '}
              para unirte
            </p>
          )}
        </section>

        {/* Footer */}
        <div className="flex items-center justify-center gap-6 pt-5 border-t border-slate-900">
          <a href="/leaderboards" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-200 transition">
            <span>🏆</span> Leaderboards
          </a>
          <span className="w-px h-4 bg-slate-800" />
          <span className="text-sm text-slate-700">MelodIQ</span>
        </div>

      </div>
    </div>
  );
}