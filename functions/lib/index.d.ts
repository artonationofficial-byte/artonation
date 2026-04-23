import * as functions from 'firebase-functions';
/**
 * Send email via Resend API (Cloud Function)
 *
 * SECURITY BENEFITS:
 * - API key never exposed to frontend
 * - Backend can validate/sanitize requests
 * - Rate limiting can be implemented
 * - Audit logging of all sent emails
 *
 * Called from frontend via:
 * const result = await firebase.functions().httpsCallable('sendEmailViaResend')({...})
 */
export declare const sendEmailViaResend: functions.HttpsFunction & functions.Runnable<any>;
/**
 * Tawk Secure Mode Hash Generation Function (v2 - Google Secret Manager)
 *
 * This callable function generates an HMAC SHA256 hash for Tawk Secure Mode.
 * It is called after a user logs in to ensure their chat is permanently linked
 * to their authenticated account and prevents email spoofing.
 *
 * Security Features:
 * - Requires authenticated user via Firebase Auth
 * - Enforces email verification (prevents unverified account abuse)
 * - Uses Google Secret Manager (TAWK_SECRET never exposed in logs)
 * - Backend-only hash generation (frontend cannot spoof)
 * - Cannot be called with arbitrary emails (only auth user's email)
 * - Secure Mode prevents: spoofing, chat mixing, history leakage
 *
 * Setup:
 * firebase functions:secrets:set TAWK_SECRET
 * firebase deploy --only functions
 */
export declare const getTawkSecureHash: functions.HttpsFunction & functions.Runnable<any>;
/**
 * Audit endpoint to log Tawk chat events
 *
 * Optional: Track when users interact with Tawk for analytics/troubleshooting
 * Logged to Firestore logs collection for review
 */
export declare const logTawkEvent: functions.HttpsFunction & functions.Runnable<any>;
