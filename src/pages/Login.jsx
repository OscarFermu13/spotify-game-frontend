import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE } from '../config/env';
import Layout from '../components/Layout';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async () => {
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Email inválido');
      return;
    }

    setSubmitting(true);

    try {
      const payload = isRegister
        ? { email, username, password }
        : { email, password };

      await axios.post(`${API_BASE}/auth/${mode}`, payload);
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Ocurrió un error';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError(null);
  };

  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-slate-800 bg-slate-800/50 text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500/40 transition disabled:opacity-50';

  return (
    <Layout>
      <div className="max-w-sm mx-auto mt-12">
        <h1 className="text-3xl font-black text-white mb-2 text-center" style={{ fontFamily: "'Syne', sans-serif" }}>
          {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
        </h1>
        <p className="text-slate-500 text-sm text-center mb-8">
          {isRegister
            ? 'Regístrate con email y contraseña'
            : 'Accede con tu email y contraseña'}
        </p>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-4" onKeyDown={(e) => e.key === 'Enter' && !submitting && handleSubmit()}>
          <div>
            <label className="block text-xs text-slate-500 mb-1.5 ml-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
              className={inputCls}
              disabled={submitting}
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs text-slate-500 mb-1.5 ml-1">Nombre de usuario</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Tu nombre"
                required
                className={inputCls}
                disabled={submitting}
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-500 mb-1.5 ml-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className={inputCls}
              disabled={submitting}
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="w-full py-3 bg-green-500 hover:bg-green-400 disabled:bg-slate-800 disabled:text-slate-600 text-black font-bold rounded-xl transition hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:hover:scale-100 text-sm"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                {isRegister ? 'Registrando…' : 'Accediendo…'}
              </span>
            ) : (
              isRegister ? 'Crear cuenta →' : 'Acceder →'
            )}
          </button>
        </form>

        <p className="text-sm text-slate-500 text-center mt-6">
          {isRegister ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
          <button
            type="button"
            onClick={switchMode}
            className="text-green-500 hover:text-green-400 underline underline-offset-2 transition font-medium"
          >
            {isRegister ? 'Inicia sesión' : 'Regístrate'}
          </button>
        </p>
      </div>
    </Layout>
  );
}
