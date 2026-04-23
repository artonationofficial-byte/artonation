import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase/config';
import emailjs from '@emailjs/browser';
import type { QuoteRequestPayload } from '../quote/quoteService';

type ReferralEmailPayload = {
  clientEmail: string;
  code: string;
  discount: number;
  timestamp: string;
};

const QUOTE_RECIPIENT_EMAIL = import.meta.env.VITE_QUOTE_RECIPIENT_EMAIL;
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

// Initialize EmailJS
if (EMAILJS_PUBLIC_KEY) {
  emailjs.init(EMAILJS_PUBLIC_KEY);
}

/**
 * Uploads files to Firebase Storage and returns download URLs
 */
async function uploadQuoteFiles(files: File[], userId: string): Promise<string[]> {
  const downloadUrls: string[] = [];

  for (const file of files) {
    try {
      const timestamp = Date.now();
      const fileName = `${timestamp}-${file.name}`;
      const filePath = `quote-requests/${userId}/${fileName}`;

      // eslint-disable-next-line no-console
      console.log('[Firebase Storage] Uploading:', filePath);

      const storageRef = ref(storage, filePath);
      await uploadBytes(storageRef, file);

      const downloadUrl = await getDownloadURL(storageRef);
      downloadUrls.push(downloadUrl);

      // eslint-disable-next-line no-console
      console.log('[Firebase Storage] Upload successful:', downloadUrl);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('[Firebase Storage] Upload failed for', file.name, error);
    }
  }

  return downloadUrls;
}

/**
 * Sends referral success email using Firebase Cloud Function + Resend
 * Cloud Function handles API key securely on backend
 */
export async function sendReferralSuccessEmail(
  payload: ReferralEmailPayload,
): Promise<void> {
  try {
    const sendEmail = httpsCallable(functions, 'sendEmailViaResend');

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Artonation Community!</h1>
        </div>
        <div style="background: white; padding: 40px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
          <p style="color: #333; font-size: 16px; line-height: 1.6;">
            Thank you for joining our community! We're excited to have you here.
          </p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 6px; margin: 20px 0; text-align: center;">
            <p style="color: #666; font-size: 14px; margin: 0 0 10px 0;">Your Referral Code:</p>
            <p style="color: #667eea; font-size: 24px; font-weight: bold; margin: 0; font-family: monospace;">${payload.code}</p>
          </div>
          <div style="background: #e8f4f8; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 4px;">
            <p style="color: #0d47a1; font-weight: bold; margin: 0 0 8px 0;">💰 Your Discount: <span style="font-size: 20px;">${payload.discount}%</span></p>
            <p style="color: #666; margin: 0; font-size: 14px;">Use this code to unlock your exclusive discount on our services!</p>
          </div>
          <p style="color: #666; font-size: 14px; line-height: 1.6; margin-top: 20px;">
            Share this code with friends and earn rewards for each referral. The more you share, the more you save!
          </p>
          <p style="color: #999; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
            This email was sent on ${payload.timestamp}
          </p>
        </div>
      </div>
    `;

    await sendEmail({
      to: payload.clientEmail,
      subject: `Welcome! Your Referral Code: ${payload.code}`,
      html: emailHtml,
      type: 'referral',
    });

    // eslint-disable-next-line no-console
    console.log('[Resend] Referral email sent successfully to:', payload.clientEmail);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[Resend] Failed to send referral email:', error);
    // Don't throw - email failure shouldn't break the UX
  }
}

/**
 * Sends quote request email using EmailJS directly
 * Works on Vercel without backend requirements
 * Note: File uploads disabled due to CORS restrictions
 */
export async function sendQuoteRequestEmail(
  payload: QuoteRequestPayload,
  files?: File[],
): Promise<void> {
  if (!QUOTE_RECIPIENT_EMAIL || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[EmailJS] Missing quote email configuration');
    }
    return;
  }

  try {
    // EmailJS template variables must match your template placeholders
    const templateParams = {
      to_email: QUOTE_RECIPIENT_EMAIL,
      user_name: payload.customer_name,
      user_email: payload.customer_email,
      service_type: payload.service_type,
      description: payload.description,
      additional_details: payload.additional_details || 'None provided',
      budget: payload.budget,
      deadline: payload.deadline,
      references: payload.references || 'None provided',
      reply_to: payload.customer_email,
    };

    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams,
    );

    // eslint-disable-next-line no-console
    console.log('[EmailJS] Quote request email sent successfully to:', QUOTE_RECIPIENT_EMAIL);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[EmailJS] Failed to send quote request email:', error);
    // Don't throw - email failure shouldn't break the UX
  }
}

/**
 * Sends newsletter subscription notification to admin
 * Notifies admin when someone subscribes from the footer
 */
export async function sendNewsletterSubscriptionEmail(subscriberEmail: string): Promise<void> {
  if (!QUOTE_RECIPIENT_EMAIL || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[EmailJS] Missing newsletter email configuration');
    }
    return;
  }

  try {
    const templateParams = {
      to_email: QUOTE_RECIPIENT_EMAIL,
      subscriber_email: subscriberEmail,
      subscription_date: new Date().toLocaleString(),
      reply_to: subscriberEmail,
    };

    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams,
    );

    // eslint-disable-next-line no-console
    console.log('[EmailJS] Newsletter subscription notification sent to:', QUOTE_RECIPIENT_EMAIL);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[EmailJS] Failed to send newsletter subscription email:', error);
    // Don't throw - email failure shouldn't break the UX
  }
}

