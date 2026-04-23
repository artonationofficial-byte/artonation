import { useState, FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { signUpWithEmail } from '../../services/firebase/auth';
import { saveClientData, verifyEmployeeHandle } from '../../services/firebase/customerService';

interface GlassLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlassLoginModal({ isOpen, onClose }: GlassLoginModalProps) {
  const [mode, setMode] = useState<'signup' | 'signin'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [employeeHandle, setEmployeeHandle] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [useWebsiteDiscount, setUseWebsiteDiscount] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const { signIn, resetPassword } = useAuth();

  // Handle form submission with Firebase Auth
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        console.log('[GlassLoginModal] Starting signin flow');
        await signIn(email, password);
        console.log('[GlassLoginModal] ✅ Signin successful');
      } else {
        // Signup flow
        console.log('[GlassLoginModal] Starting signup flow');

        if (useWebsiteDiscount) {
          // Website discount path - no validation needed
          console.log('[GlassLoginModal] Using website 5% discount - creating account...');

          const user = await signUpWithEmail(email, password);
          const uid = user.uid;

          console.log('[GlassLoginModal] ✅ Auth user created with uid:', uid);
          console.log('[GlassLoginModal] Saving client record with website discount...');

          // Save client record to Firestore with 5% website discount
          const clientResult = await saveClientData({
            email,
            userId: uid,
            discountType: 'website',
            discountPercentage: 5,
          });

          if (clientResult.success) {
            console.log('[GlassLoginModal] ✅ Client record saved with 5% website discount');
            console.log('[GlassLoginModal] Client ID:', clientResult.clientId);
            
            // Store client ID in sessionStorage for later use
            sessionStorage.setItem('clientId', clientResult.clientId);
            sessionStorage.setItem('discountPercentage', '5');
            sessionStorage.setItem('discountType', 'website');
            
            setSuccessMessage('Account created! 5% website discount applied. 🎉');
          } else {
            console.error('[GlassLoginModal] ❌ Failed to save client record:', clientResult.error);
            setLocalError(`Account created successfully! However, discount setup encountered an issue: ${clientResult.error || 'Unknown error'}. Please check the browser console (F12) and ensure your Firestore "clients" collection exists with proper security rules.`);
          }
        } else {
          // Referral code path
          console.log('[GlassLoginModal] Using referral code - validating...');

          // Validate inputs
          if (!referralCode.trim()) {
            setLocalError('Referral code is required.');
            setIsLoading(false);
            return;
          }
          if (!employeeHandle.trim()) {
            setLocalError('Employee handle is required.');
            setIsLoading(false);
            return;
          }

          // Create auth user first
          const user = await signUpWithEmail(email, password);
          const uid = user.uid;

          console.log('[GlassLoginModal] ✅ Auth user created with uid:', uid);

          // VALIDATE EMPLOYEE HANDLE
          console.log('[GlassLoginModal] Validating employee handle...');
          const verification = await verifyEmployeeHandle(employeeHandle.trim());

          if (!verification.valid) {
            console.error('[GlassLoginModal] ❌ Employee handle validation failed');
            setLocalError('Invalid employee handle. Please check and try again.');
            setIsLoading(false);
            return;
          }

          console.log('[GlassLoginModal] ✅ Employee handle verified. Discount:', verification.discount);

          // Save client record to Firestore with referral details
          const clientResult = await saveClientData({
            email,
            userId: uid,
            discountType: 'referral',
            discountPercentage: verification.discount || 10,
            referralCode: referralCode.trim(),
            employeeHandle: employeeHandle.trim(),
          });

          if (clientResult.success) {
            console.log('[GlassLoginModal] ✅ Client record saved successfully');
            console.log('[GlassLoginModal] Client ID:', clientResult.clientId);
            
            // Store client ID in sessionStorage for later use
            sessionStorage.setItem('clientId', clientResult.clientId);
            sessionStorage.setItem('discountPercentage', (verification.discount || 10).toString());
            sessionStorage.setItem('discountType', 'referral');
            
            setSuccessMessage(
              `Account created! ${verification.discount || 10}% discount applied. 🎉`
            );
          } else {
            console.error('[GlassLoginModal] ❌ Failed to save client record:', clientResult.error);
            setLocalError(`Account created successfully! However, discount setup encountered an issue: ${clientResult.error || 'Unknown error'}. Please check the browser console (F12).`);
          }
        }
      }

      // Close modal on successful auth (only if no error)
      if (!localError) {
        setTimeout(() => {
          console.log('[GlassLoginModal] Closing modal after successful auth');
          onClose();
        }, 1500);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      console.error('[GlassLoginModal] Error during auth flow:', message);
      setLocalError(message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google login placeholder
  const handleGoogleLogin = () => {
    console.log('Google login initiated');
    setLocalError('Google login is not yet configured. Please use email/password.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal content */}
      <div className="relative w-full max-w-sm animate-in fade-in duration-600">
        {/* Glass morphism card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl rounded-3xl p-8 space-y-6">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            aria-label="Close login modal"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              {mode === 'signup' ? 'Create Account' : 'Welcome'}
            </h1>
            <p className="text-sm text-white/60">
              {mode === 'signup'
                ? 'Join our community of artists and commissioners'
                : 'Sign in to access the website'}
            </p>
          </div>

          {/* Toggle Switch */}
          <div className="flex gap-1 bg-white/10 rounded-full p-1 backdrop-blur-sm">
            <button
              onClick={() => {
                setMode('signin');
                setLocalError(null);
                setSuccessMessage(null);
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
                setSuccessMessage(null);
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
          {localError && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg px-4 py-3 text-sm text-red-200" role="alert">
              {localError}
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="bg-green-500/20 border border-green-500/50 rounded-lg px-4 py-3 text-sm text-green-200" role="status">
              {successMessage}
            </div>
          )}

          {/* Reset Password Form */}
          {resetMode && (
            <div className="space-y-4">
              <h2 className="text-white text-lg font-semibold">
                Reset Password
              </h2>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-white/30 focus:bg-white/15 transition-all duration-200"
              />

              <button
                onClick={async () => {
                  try {
                    await resetPassword(email);
                    setResetMessage('Reset email sent ✔ Check inbox');
                  } catch (e: any) {
                    setResetMessage(e.message);
                  }
                }}
                className="w-full bg-blue-500 py-2 rounded-lg text-white font-medium hover:bg-blue-600 transition-all duration-200"
              >
                Send Reset Email
              </button>

              {resetMessage && (
                <p className="text-sm text-green-300">{resetMessage}</p>
              )}

              <button
                onClick={() => {
                  setResetMode(false);
                  setResetMessage('');
                }}
                className="text-xs text-white/50 hover:text-white/70 transition-colors"
              >
                Back to login
              </button>
            </div>
          )}

          {/* Form */}
          {!resetMode && (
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

            {/* Forgot Password Button (Signin only) */}
            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => setResetMode(true)}
                className="text-xs text-white/60 hover:text-white"
              >
                Forgot Password?
              </button>
            )}

            {/* Discount Option Toggle (Signup only) */}
            {mode === 'signup' && (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-1">
                      {useWebsiteDiscount ? '✨ 5% Website Discount' : 'Enter Referral Code'}
                    </label>
                    <p className="text-xs text-white/50">
                      {useWebsiteDiscount
                        ? 'Get instant 5% discount with no code needed'
                        : 'Use a referral code for potentially higher discounts'}
                    </p>
                  </div>
                  {/* Slider Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      setUseWebsiteDiscount(!useWebsiteDiscount);
                      setLocalError(null);
                      setReferralCode('');
                      setEmployeeHandle('');
                    }}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300 ${
                      useWebsiteDiscount
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600'
                        : 'bg-white/20'
                    }`}
                    disabled={isLoading}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 ${
                        useWebsiteDiscount ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* Referral Code (Signup only, conditional) */}
            {mode === 'signup' && !useWebsiteDiscount && (
              <div>
                <label htmlFor="referralCode" className="block text-xs font-medium text-white/70 mb-2">
                  Referral Code *
                </label>
                <input
                  id="referralCode"
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="e.g., EMP001"
                  className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/40 focus:outline-none focus:border-white/30 focus:bg-white/15 transition-all duration-200"
                  required
                  disabled={isLoading}
                />
              </div>
            )}

            {/* Employee Handle (Signup only, conditional) */}
            {mode === 'signup' && !useWebsiteDiscount && (
              <div>
                <label htmlFor="employeeHandle" className="block text-xs font-medium text-white/70 mb-2">
                  Employee Handle *
                </label>
                <input
                  id="employeeHandle"
                  type="text"
                  value={employeeHandle}
                  onChange={(e) => setEmployeeHandle(e.target.value)}
                  placeholder="e.g., @artist"
                  className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/40 focus:outline-none focus:border-white/30 focus:bg-white/15 transition-all duration-200"
                  required
                  disabled={isLoading}
                />
              </div>
            )}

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
                useWebsiteDiscount ? '✨ Create Account with 5% Discount' : 'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>
          )}

          {/* Divider (only show when not in reset mode) */}
          {!resetMode && (
            <>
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
            </>
          )}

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

          {/* Skip button for guests */}
          <button
            onClick={onClose}
            className="w-full text-white/60 hover:text-white/80 font-medium py-2 text-sm transition-colors"
          >
            Continue as Guest
          </button>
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
