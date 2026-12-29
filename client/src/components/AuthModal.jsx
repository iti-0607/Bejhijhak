import { useState } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { loginUser, registerUser } from '../services/api';

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await loginUser({ email, password })
          : await registerUser({ name, email, password });

      localStorage.setItem('bejhijhak_token', data.token);
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-saffron p-6 sm:p-7 relative space-y-5 shadow-2xl animate-pop-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-cream text-ink-muted hover:text-ink cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-soft text-teal-dark text-[11px] font-extrabold">
            <ShieldCheck className="w-3.5 h-3.5" /> Persistent IST Progress
          </span>
          <h2 className="font-display text-2xl font-bold text-ink">
            {mode === 'login' ? 'Welcome back!' : 'Create your account'}
          </h2>
          <p className="text-sm font-semibold text-ink-muted">
            {mode === 'login'
              ? 'Sign in to pick up right where you left off.'
              : 'Save your ladder, daily streak, and confidence scores forever.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <input
              type="text"
              placeholder="Full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border-2 border-ink/15 bg-cream/40 px-4 py-3 text-sm font-semibold focus:outline-none focus:border-saffron"
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border-2 border-ink/15 bg-cream/40 px-4 py-3 text-sm font-semibold focus:outline-none focus:border-saffron"
          />
          <input
            type="password"
            placeholder="Password (min 6 chars)"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border-2 border-ink/15 bg-cream/40 px-4 py-3 text-sm font-semibold focus:outline-none focus:border-saffron"
          />

          {error && (
            <p className="text-xs font-bold text-coral bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-3d btn-saffron w-full py-3.5 text-base">
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs font-bold text-ink-muted">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="text-saffron hover:underline cursor-pointer"
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}
