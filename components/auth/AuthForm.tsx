import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AuthForm: React.FC = () => {
  const { signIn, signUp, error, loading } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: Location } };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);

    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }

      const redirectTo =
        location.state && location.state.from ? location.state.from.pathname : '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'There was a problem with authentication.';
      setLocalError(message);
    }
  };

  const activeError = localError || error;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col rounded-xl bg-slate-900/90 p-6 shadow-xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-100">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <div className="flex rounded-full bg-slate-800 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`px-3 py-1 rounded-full ${
              mode === 'login' ? 'bg-pink-500 text-white' : 'text-slate-300'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`px-3 py-1 rounded-full ${
              mode === 'signup' ? 'bg-pink-500 text-white' : 'text-slate-300'
            }`}
          >
            Sign up
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="auth-email" className="block text-sm font-medium text-slate-200">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            required
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-pink-400 focus:outline-none focus:ring-1 focus:ring-pink-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label
            htmlFor="auth-password"
            className="block text-sm font-medium text-slate-200"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-pink-400 focus:outline-none focus:ring-1 focus:ring-pink-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {activeError && (
          <p className="text-sm text-red-400" role="alert">
            {activeError}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex w-full items-center justify-center rounded-md bg-pink-500 px-4 py-2 text-sm font-medium text-white shadow hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>
      </form>
    </div>
  );
};

export default AuthForm;

