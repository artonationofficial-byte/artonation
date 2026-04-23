import type { Client, Employee, ClientOwnerType } from '../../services/firebase/db';

export type ReferralInput = {
  email: string;
  referralCode: string;
};

export type ReferralValidationResult = {
  isValid: boolean;
  error?: string;
};

export type DiscountResolution = {
  discount: number;
  ownerType: ClientOwnerType;
  assignedOwner: string;
  parentReferral: string | null;
};

export function sanitizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function sanitizeReferralCode(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/gi, '');
}

export function validateReferralInput(input: ReferralInput): ReferralValidationResult {
  const email = sanitizeEmail(input.email);
  const code = sanitizeReferralCode(input.referralCode);

  if (!email || !code) {
    return { isValid: false, error: 'Email and referral code are required.' };
  }

  if (email.length > 254 || code.length > 64) {
    return { isValid: false, error: 'Input values are too long.' };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address.' };
  }

  const codePattern = /^[a-zA-Z0-9_-]+$/;
  if (!codePattern.test(code)) {
    return { isValid: false, error: 'Referral code contains invalid characters.' };
  }

  return { isValid: true };
}

export function preventSelfReferral(options: {
  email: string;
  employeeMatch: Employee | null;
}): ReferralValidationResult {
  const email = sanitizeEmail(options.email);
  if (options.employeeMatch && sanitizeEmail(options.employeeMatch.email) === email) {
    return {
      isValid: false,
      error: 'You cannot use your own referral code.',
    };
  }
  return { isValid: true };
}

export function resolveDiscount(params: {
  employeeMatch: Employee | null;
  clientMatch: Client | null;
}): DiscountResolution | null {
  const { employeeMatch, clientMatch } = params;

  if (employeeMatch) {
    const ownerType: ClientOwnerType =
      employeeMatch.type === 'official' ? 'official' : 'employee';
    const discount = ownerType === 'official' ? 5 : 10;
    return {
      discount,
      ownerType,
      assignedOwner: employeeMatch.id,
      parentReferral: null,
    };
  }

  if (clientMatch) {
    // Client referred via employee: highest tier.
    const ownerType: ClientOwnerType = clientMatch.ownerType || 'client';
    const discount = ownerType === 'employee' ? 15 : clientMatch.discount || 5;

    return {
      discount,
      ownerType,
      assignedOwner: clientMatch.assignedOwner,
      parentReferral: clientMatch.id ?? null,
    };
  }

  return null;
}

