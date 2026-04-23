import { useState, FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function GlassLoginPage() {
  const [mode, setMode] = useState<'signup' | 'signin'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { signIn, signUp, error: authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: Location } };

  // Handle form submission with Firebase Auth
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }

      // Redirect to home or original page after successful auth
      const redirectTo =
        location.state && location.state.from ? location.state.from.pathname : '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setLocalError(message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google login placeholder
  const handleGoogleLogin = () => {
    // Placeholder: Google OAuth logic would go here
    console.log('Google login initiated');
    setLocalError('Google login is not yet configured. Please use email/password.');
  };

  const activeError = localError || authError;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-gray-900 to-black px-4 py-8">
      {/* Animated container with fade-in and slight scale effect */}
      <div className="w-full max-w-sm animate-in fade-in duration-600">
        {/* Glass morphism card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl rounded-3xl p-8 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-sm text-white/60">
              {mode === 'signup'
                ? 'Join our community of artists and commissioners'
                : 'Access your artistic portfolio'}
            </p>
          </div>

          {/* Toggle Switch */}
          <div className="flex gap-1 bg-white/10 rounded-full p-1 backdrop-blur-sm">
            <button
              onClick={() => {
                setMode('signin');
                setLocalError(null);
              }}
              className={`flex-1 py-2.5 rounded-full font-medium text-sm transition-all duration-300 ${
                mode === 'signin'
                  ? 'bg-white text-gray-900 shadow-lg'
                  : 'text-white/70 hover:text-white'
              }`}
              aria-pressed={mode === 'signin'}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMode('signup');
                setLocalError(null);
              }}
              className={`flex-1 py-2.5 rounded-full font-medium text-sm transition-all duration-300 ${
                mode === 'signup'
                  ? 'bg-white text-gray-900 shadow-lg'
                  : 'text-white/70 hover:text-white'
              }`}
              aria-pressed={mode === 'signup'}
            >
              Sign Up
            </button>
          </div>

          {/* Error Message */}
          {activeError && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg px-4 py-3 text-sm text-red-200" role="alert">
              {activeError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-white/70 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/40 focus:outline-none focus:border-white/30 focus:bg-white/15 transition-all duration-200"
                required
                disabled={isLoading}
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-medium text-white/70 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={6}
                className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/40 focus:outline-none focus:border-white/30 focus:bg-white/15 transition-all duration-200"
                required
                disabled={isLoading}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-blue-500/50 disabled:to-purple-600/50 text-white font-semibold py-2.5 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25 active:scale-95 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </span>
              ) : mode === 'signup' ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs font-medium text-white/50">OR</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Google Login Button (Placeholder) */}
          <button
            onClick={handleGoogleLogin}
            type="button"
            className="w-full flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium py-2.5 rounded-lg transition-all duration-300 hover:border-white/20 disabled:opacity-50"
            disabled={isLoading}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Footer Text */}
          <p className="text-xs text-white/40 text-center">
            By continuing, you agree to our{' '}
            <a href="#" className="text-white/70 hover:text-white transition-colors underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-white/70 hover:text-white transition-colors underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>

      {/* Add CSS animations for smooth effects */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: no-preference) {
          .animate-in {
            animation: fadeIn 0.6s ease-out;
          }
        }
      `}</style>
    </div>
  );
}