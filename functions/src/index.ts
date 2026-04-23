import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { createHmac } from 'crypto';

// Initialize Firebase Admin SDK
admin.initializeApp();

interface ResendEmailPayload {
  to: string;
  from?: string;
  replyTo?: string;
  subject: string;
  html: string;
  type: 'quote' | 'referral'; // Track email type for logging
}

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
export const sendEmailViaResend = functions.https.onCall(
  async (request: any) => {
    const context = request.auth;
    const data: ResendEmailPayload = request.data;

    // Verify user is authenticated
    if (!context) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'You must be logged in to send emails.',
      );
    }

    // Validate required fields
    if (!data.to || !data.subject || !data.html) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Missing required fields: to, subject, html',
      );
    }

    // Get Resend API key from environment or hardcoded (development only)
    // WARNING: Hardcoded keys are for development only!
    // After upgrading to Blaze plan, use: process.env.RESEND_API_KEY (from secrets)
    let resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      // Development fallback (temporary)
      resendApiKey = 're_bbqETpeL_FHab3e44nCqKi8rtPhgfD7eV';
      console.warn(
        '[Resend] Using hardcoded API key (development only). ' +
          'Upgrade Firebase to Blaze plan to use secure secrets.',
      );
    }
    if (!resendApiKey) {
      console.error('[Resend] API key not configured in Cloud Functions');
      throw new functions.https.HttpsError(
        'internal',
        'Email service is not properly configured.',
      );
    }

    // Set defaults
    const fromEmail = data.from || 'onboarding@resend.dev';
    const sanitizedTo = String(data.to).trim().toLowerCase();
    const replyTo = data.replyTo ? String(data.replyTo).trim().toLowerCase() : undefined;

    // Basic email validation
    if (!sanitizedTo.includes('@')) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Invalid recipient email address.',
      );
    }

    try {
      // Call Resend API from backend
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: sanitizedTo,
          ...(replyTo && { replyTo }),
          subject: data.subject,
          html: data.html,
        }),
      });

      if (!response.ok) {
        const errorData = (await response.json()) as { message?: string };
        console.error('[Resend] API Error:', errorData);
        throw new Error(errorData.message || 'Failed to send email');
      }

      const result = (await response.json()) as { id: string };

      // Log successful email send
      await admin.firestore().collection('emailLogs').add({
        type: data.type,
        to: sanitizedTo,
        ...(replyTo && { replyTo }),
        subject: data.subject,
        sentBy: context.uid,
        sentByEmail: context.email,
        resendId: result.id,
        status: 'sent',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log(`[Resend] ${data.type} email sent to ${sanitizedTo} (ID: ${result.id})`);

      return {
        success: true,
        emailId: result.id,
        message: 'Email sent successfully',
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Log failed email attempt
      await admin.firestore().collection('emailLogs').add({
        type: data.type,
        to: sanitizedTo,
        subject: data.subject,
        sentBy: context.uid,
        sentByEmail: context.email,
        status: 'failed',
        error: errorMessage,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      }).catch((logError) => {
        console.error('[Resend] Failed to log email failure:', logError);
      });

      console.error('[Resend] Failed to send email:', errorMessage);
      throw new functions.https.HttpsError(
        'internal',
        `Failed to send email: ${errorMessage}`,
      );
    }
  },
);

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
export const getTawkSecureHash = functions.https.onCall(
  async (request: any) => {
    const context = request.auth;

    // Verify user is authenticated
    if (!context) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated to generate Tawk secure hash.',
      );
    }

    const { uid, email } = context;

    // Verify email exists
    if (!email) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'User email is required for Tawk secure mode.',
      );
    }

    // SECURITY: Enforce email verification
    // Prevents unverified accounts from generating valid hashes
    // User must verify email before using chat
    try {
      const user = await admin.auth().getUser(uid);
      if (!user.emailVerified) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'Email must be verified to use chat features. Please verify your email first.',
        );
      }
    } catch (error) {
      if (error instanceof functions.https.HttpsError) {
        throw error;
      }
      console.error('[Tawk] Error verifying user email:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to verify user account.',
      );
    }

    // Get TAWK_SECRET from Google Secret Manager
    // Via secrets[] config - processed by Firebase and never exposed in logs
    // Much more secure than deprecated functions:config:set
    const tawkSecret = process.env.TAWK_SECRET;

    if (!tawkSecret) {
      console.error(
        '[Tawk] TAWK_SECRET not found in Secret Manager. ' +
          'Set it with: firebase functions:secrets:set TAWK_SECRET',
      );
      throw new functions.https.HttpsError(
        'internal',
        'Tawk secure mode is not properly configured on the server.',
      );
    }

    // Generate secure hash for Tawk Secure Mode
    // Formula: HMAC_SHA256(user_email, TAWK_SECRET)
    // Only someone with the secret can generate this hash
    const hash = createHmac('sha256', tawkSecret)
      .update(email)
      .digest('hex');

    // Audit log - records that hash was generated
    // Note: We log the USER, not the secret
    console.log(
      `[Tawk Secure Hash] Generated for UID ${uid} | Email ${email} | Time ${new Date().toISOString()}`,
    );

    return {
      success: true,
      hash,
      email, // Frontend can verify returned email matches input
      timestamp: new Date().toISOString(),
    };
  },
);

/**
 * Audit endpoint to log Tawk chat events
 *
 * Optional: Track when users interact with Tawk for analytics/troubleshooting
 * Logged to Firestore logs collection for review
 */
export const logTawkEvent = functions.https.onCall(
  async (request: any) => {
    const context = request.auth;
    const data = request.data;

    // Verify user is authenticated
    if (!context) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated to log events.',
      );
    }

    const { uid, email } = context;
    const { eventType, metadata } = data;

    // Validate event type parameter
    if (!eventType || typeof eventType !== 'string') {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'eventType is required and must be a string (e.g., "chat_opened", "message_sent").',
      );
    }

    // Log to Firestore for audit trail
    try {
      await admin.firestore().collection('logs').add({
        type: 'tawk_event',
        userId: uid,
        userEmail: email,
        eventType,
        metadata: metadata || {},
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log(`[Tawk Event] ${eventType} for user ${uid}`);

      return { success: true };
    } catch (error) {
      console.error('[Tawk] Error logging event:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to log event.',
      );
    }
  },
);
