import { getClientByEmailOrUserId, type Client } from './firebase/db';
import { AppUser } from './firebase/auth';

let cachedClient: Client | null = null;
let loadingPromise: Promise<Client | null> | null = null;

export async function getUserDiscount(user: AppUser | null): Promise<number> {
  if (!user) {
    return 0;
  }

  if (cachedClient && cachedClient.userId === user.uid) {
    return normalizeDiscount(cachedClient.discount);
  }

  if (!loadingPromise) {
    loadingPromise = getClientByEmailOrUserId({
      userId: user.uid,
      email: user.email ?? undefined,
    })
      .then((client) => {
        cachedClient = client;
        return client;
      })
      .finally(() => {
        loadingPromise = null;
      });
  }

  const client = await loadingPromise;
  if (!client) return 0;

  return normalizeDiscount(client.discount);
}

export function applyDiscount(basePrice: number, discountPercent: number): {
  discountedPrice: number;
  discountPercent: number;
} {
  const safeDiscount = normalizeDiscount(discountPercent);
  const safeBase = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
  const discounted = safeBase * (1 - safeDiscount / 100);

  return {
    discountedPrice: Math.max(0, Math.round(discounted)),
    discountPercent: safeDiscount,
  };
}

export function normalizeDiscount(discount: number | undefined | null): number {
  const allowed = [0, 5, 10, 15];
  const value = typeof discount === 'number' ? discount : 0;
  if (!allowed.includes(value)) {
    return 0;
  }
  return value;
}

export function clearDiscountCache(): void {
  cachedClient = null;
  loadingPromise = null;
}

