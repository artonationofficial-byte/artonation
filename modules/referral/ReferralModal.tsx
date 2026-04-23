import React, { useEffect, useState } from 'react';
import { submitReferralGate, getStoredReferralUnlock } from './referralService';

type Props = {
  isOpen: boolean;
  onCompleted: () => void;
  onSkip: () => void;
};

const ReferralModal: React.FC<Props> = ({ isOpen, onCompleted, onSkip }) => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const unlocked = getStoredReferralUnlock();
    if (unlocked) {
      onCompleted();
    }
  }, [isOpen, onCompleted]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await submitReferralGate({ email, referralCode: code });
      onCompleted();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'There was a problem validating your code.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    onSkip();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="referral-modal-title"
      aria-describedby="referral-modal-description"
    >
      <div className="mx-4 w-full max-w-lg rounded-xl bg-slate-900 p-6 text-slate-100 shadow-xl">
        <h2 id="referral-modal-title" className="mb-2 text-xl font-semibold">
          Unlock Exclusive Referral Discounts
        </h2>
        <p id="referral-modal-description" className="mb-4 text-sm text-slate-300">
          Enter your email and referral code to see if you qualify for special pricing.
          You can also continue without a referral.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="referral-email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="referral-email"
              type="email"
              required
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm focus:border-pink-400 focus:outline-none focus:ring-1 focus:ring-pink-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="referral-code" className="block text-sm font-medium">
              Referral Code
            </label>
            <input
              id="referral-code"
              type="text"
              required
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm uppercase tracking-wide focus:border-pink-400 focus:outline-none focus:ring-1 focus:ring-pink-400"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-md bg-pink-500 px-4 py-2 text-sm font-medium text-white shadow hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Checking…' : 'Apply Referral'}
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center justify-center rounded-md border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
            >
              Continue without referral
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReferralModal;

