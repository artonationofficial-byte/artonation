import { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';

interface TawkHashResponse {
  success: boolean;
  hash: string;
  email: string;
  timestamp: string;
}

interface UseTawkSecureHashResult {
  hash: string | null;
  loading: boolean;
  error: string | null;
  generateHash: () => Promise<string>;
}

/**
 * Hook to generate Tawk Secure Mode hash from Cloud Function
 *
 * Usage:
 * const { hash, loading, error, generateHash } = useTawkSecureHash();
 *
 * // After Firebase login
 * const hash = await generateHash();
 * initTawk({ tawkHash: hash, ... });
 */
export const useTawkSecureHash = (): UseTawkSecureHashResult => {
  const [hash, setHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateHash = useCallback(async (): Promise<string> => {
    setLoading(true);
    setError(null);

    try {
      const functions = getFunctions();
      const getTawkHash = httpsCallable<void, TawkHashResponse>(
        functions,
        'getTawkSecureHash',
      );

      const result = await getTawkHash();

      if (!result.data.success) {
        throw new Error('Failed to generate Tawk secure hash');
      }

      const generatedHash = result.data.hash;
      setHash(generatedHash);

      console.log('[Tawk Secure Mode] Hash generated successfully');

      return generatedHash;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown error generating hash';
      setError(errorMessage);
      console.error('[Tawk Secure Mode] Error:', errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    hash,
    loading,
    error,
    generateHash,
  };
};

/**
 * Hook to log Tawk events to Firestore
 * Useful for audit trails and analytics
 */
export const useTawkEventLog = () => {
  const logEvent = useCallback(
    async (eventType: string, metadata?: Record<string, any>) => {
      try {
        const functions = getFunctions();
        const logTawkEventFn = httpsCallable(functions, 'logTawkEvent');

        await logTawkEventFn({ eventType, metadata });

        console.log(`[Tawk Event Log] Logged: ${eventType}`);
      } catch (err) {
        console.error('[Tawk Event Log] Error:', err);
        // Don't throw - event logging should not break user flow
      }
    },
    [],
  );

  return { logEvent };
};
