import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EqBars from './components/EqBars';
import SectionLabel from './components/app/SectionLabel';
import DailyCard from './components/app/DailyCard';
import PackPreviewCard from './components/app/PackPreviewCard';
import useHomeData from './hooks/useHomeData';
import usePackPlay from './hooks/usePackPlay';

const inputCls = "w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-800/50 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/40 transition disabled:opacity-50";

export default function App() {
  const navigate = useNavigate();
  const { user, daily, dailyError, dailyLoading, packs, isAuthenticated, authChecking, logout, updateUser } = useHomeData();
  const { playing: playingPack, playPack: handlePlayPack } = usePackPlay();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const [joinInput, setJoinInput] = useState('');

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

  const displayPacks = packs.filter((p) => p.unlocked).slice(0, 4);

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
                <button onClick={logout} className="text-xs text-slate-600 hover:text-slate-400 transition">Salir</button>
              </>
            ) : (
              <a href="/login"
                className="px-4 py-2 bg-green-500 hover:bg-green-400 text-black text-sm font-bold rounded-xl transition hover:scale-105 active:scale-95">
                Iniciar sesión
              </a>
            )}
          </div>
        </header>

        {/* Daily */}
        {isAuthenticated && (
          <section className="mb-10">
            <SectionLabel>Reto del día</SectionLabel>
            <DailyCard
              daily={daily}
              dailyError={dailyError}
              dailyLoading={dailyLoading}
              onPlay={() => navigate(`/session/${daily.sessionId}`)}
              onLeaderboard={() => navigate('/leaderboards?tab=daily')}
            />
          </section>
        )}

        {/* Packs */}
        {isAuthenticated && displayPacks.length > 0 && (
          <section className="mb-10">
            <SectionLabel action={
              <a href="/packs" className="text-xs text-slate-500 hover:text-slate-300 transition shrink-0">Ver todos →</a>
            }>
              Packs
            </SectionLabel>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {displayPacks.map((pack) => (
                <PackPreviewCard
                  key={pack.id}
                  pack={pack}
                  loading={playingPack === pack.slug}
                  onClick={() => handlePlayPack(pack)}
                />
              ))}
            </div>
            {packs.length > 4 && (
              <button onClick={() => navigate('/packs')}
                className="mt-3 w-full py-2.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/50 text-slate-500 hover:text-slate-300 text-sm transition">
                Ver los {packs.length} packs disponibles
              </button>
            )}
          </section>
        )}

        {isAuthenticated && packs.length === 0 && !authChecking && (
          <section className="mb-10">
            <SectionLabel>Packs</SectionLabel>
            <a href="/packs"
              className="flex items-center justify-between px-5 py-4 rounded-2xl border border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-800/50 transition group">
              <div>
                <p className="text-sm font-bold text-slate-200 group-hover:text-white transition">🎮 Explorar packs</p>
                <p className="text-xs text-slate-500 mt-0.5">Colecciones temáticas curadas — cada partida es diferente</p>
              </div>
              <span className="text-slate-600 group-hover:text-slate-400 transition text-lg">→</span>
            </a>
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
              <a href="/login" className="text-green-500 hover:text-green-400 underline underline-offset-2 transition">
                Inicia sesión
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