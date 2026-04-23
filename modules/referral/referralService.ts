import {
  createOrUpdateClientReferral,
  getClientByEmailOrUserId,
  getClientByReferralCode,
  getEmployeeByReferralCode,
  logEvent,
  type Client,
} from '../../services/firebase/db';
import { sendReferralSuccessEmail } from '../../services/email/emailService';
import {
  sanitizeEmail,
  sanitizeReferralCode,
  validateReferralInput,
  preventSelfReferral,
  resolveDiscount,
} from './validationEngine';

export type ReferralGatePayload = {
  email: string;
  referralCode: string;
  userId?: string | null;
};

const REFERRAL_UNLOCK_KEY = 'referralUnlocked';

export function getStoredReferralUnlock(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(REFERRAL_UNLOCK_KEY);
  } catch {
    return null;
  }
}

export function setStoredReferralUnlock(identifier: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(REFERRAL_UNLOCK_KEY, identifier);
  } catch {
    // Swallow; failure here should not block UX.
  }
}

export async function submitReferralGate(
  payload: ReferralGatePayload,
): Promise<Client> {
  const validation = validateReferralInput(payload);
  if (!validation.isValid) {
    throw new Error(validation.error || 'Invalid referral input.');
  }

  const email = sanitizeEmail(payload.email);
  const referralCode = sanitizeReferralCode(payload.referralCode);

  const [employeeMatch, clientMatch] = await Promise.all([
    getEmployeeByReferralCode(referralCode),
    getClientByReferralCode(referralCode),
  ]);

  const selfCheck = preventSelfReferral({ email, employeeMatch });
  if (!selfCheck.isValid) {
    throw new Error(selfCheck.error || 'Self-referral is not allowed.');
  }

  const discountResolution = resolveDiscount({ employeeMatch, clientMatch });
  if (!discountResolution) {
    throw new Error('This referral code is not recognized.');
  }

  const client: Client = {
    email,
    userId: payload.userId ?? null,
    usedCode: referralCode,
    assignedOwner: discountResolution.assignedOwner,
    ownerType: discountResolution.ownerType,
    discount: discountResolution.discount,
    parentReferral: discountResolution.parentReferral,
  };

  const storedClient = await createOrUpdateClientReferral(client);

  setStoredReferralUnlock(storedClient.id || storedClient.email);

  await logEvent({
    eventType: 'referral_gate_completed',
    metadata: {
      email,
      usedCode: referralCode,
      discount: storedClient.discount,
      ownerType: storedClient.ownerType,
    },
  });

  // Send referral confirmation email with Resend
  void sendReferralSuccessEmail({
    clientEmail: storedClient.email,
    code: storedClient.usedCode,
    discount: storedClient.discount,
    timestamp: new Date().toISOString(),
  });

  return storedClient;
}

export async function linkUserToReferral(params: {
  userId: string;
  email?: string | null;
}): Promise<void> {
  const email = params.email ? sanitizeEmail(params.email) : undefined;
  const existing = await getClientByEmailOrUserId({
    userId: params.userId,
    email,
  });

  if (!existing) return;

  await createOrUpdateClientReferral({
    ...existing,
    id: existing.id,
    userId: params.userId,
  });
}

