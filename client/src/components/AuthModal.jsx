import { useState } from 'react';
import { X } from 'lucide-react';
import { loginUser, registerUser } from '../services/api';

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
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
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-saffron p-6 relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-ink/50 hover:text-ink cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            {mode === 'login' ? 'Welcome back!' : 'Create your account'}
          </h2>
          <p className="text-sm font-semibold text-ink/60 mt-1">
            {mode === 'login'
              ? 'Sign in to continue your Bejhijhak journey.'
              : 'Save your roadmap, streaks, and practice progress.'}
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
              className="w-full rounded-xl border-2 border-ink/15 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-saffron"
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border-2 border-ink/15 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-saffron"
          />
          <input
            type="password"
            placeholder="Password (min 6 chars)"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border-2 border-ink/15 px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-saffron"
          />

          {error && <p className="text-xs font-bold text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-saffron border-b-4 border-saffron-dark active:border-b-0 active:translate-y-0.5 text-white font-display font-bold text-base cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs font-bold text-ink/60">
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