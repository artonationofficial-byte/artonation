import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserDiscount } from '../services/discountEngine';

type DiscountState = {
  discountPercent: number;
  loading: boolean;
  error: string | null;
};

export function useDiscount(): DiscountState {
  const { user } = useAuth();
  const [discountPercent, setDiscountPercent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchDiscount() {
      if (!user) {
        setDiscountPercent(0);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const percent = await getUserDiscount(user);
        if (!cancelled) {
          setDiscountPercent(percent);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to load your discount.';
        if (!cancelled) {
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDiscount();

    return () => {
      cancelled = true;
    };
  }, [user]);

  return { discountPercent, loading, error };
}

