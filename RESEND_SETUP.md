# ✅ Resend Integration - Complete Setup Guide

## 🔴 Current Status: Cloud Functions Not Deployed

Your frontend code is ready! But the Cloud Functions haven't been deployed yet. Here's what to do:

---

## 📋 Step-by-Step Deployment

### Step 1: Install Dependencies
```bash
cd functions
npm install
cd ..
```

### Step 2: Set Resend API Key in Firebase Secrets

This keeps your API key secure - it will NEVER be exposed in frontend code.

```bash
firebase functions:secrets:set RESEND_API_KEY
```

When prompted, paste your Resend API key:
```
re_bbqETpeL_FHab3e44nCqKi8rtPhgfD7eV
```

### Step 3: Update Firestore Security Rules

```bash
firebase deploy --only firestore:rules
```

This allows authenticated users to log events and Cloud Functions to write email logs.

### Step 4: Deploy Cloud Functions

```bash
firebase deploy --only functions
```

Watch for this success message:
```
✓ functions deployed successfully
```

---

## 🧪 Testing After Deployment

1. **Sign in** at `http://localhost:3000`
2. **Submit a quote** or **use a referral code**
3. **Open browser console** (F12) and look for:

✅ Success:
```
[Resend] Quote request email sent successfully to: artonationofficial@gmail.com
```

❌ If you see error:
```
FirebaseError: internal
```
→ Check that `RESEND_API_KEY` secret was set correctly

❌ If you see CORS error:
```
Access to fetch at 'https://us-central1-...' has been blocked by CORS policy
```
→ Functions might not be deployed, redeploy them

---

## 🔄 Email Flow After Deployment

```
Customer fills quote form
        ↓
Clicks "Submit"
        ↓
Browser authenticates user
        ↓
Calls Firebase Cloud Function (sendEmailViaResend)
        ↓
Cloud Function receives API key from secrets
        ↓
Sends to Resend API securely
        ↓
Customer gets email ✉️
        ↓
Email logged in Firestore for audit trail
```

---

## 🔒 Security Built-in

✅ API key **NEVER** exposed to browser
✅ API key **ONLY** in Cloud Functions
✅ Firebase secrets **ENCRYPTED** and secure
✅ All emails **LOGGED** in Firestore
✅ Only **AUTHENTICATED** users can send emails

---

## 📧 Custom Sender Email (Optional)

Right now emails come from `onboarding@resend.dev` (Resend's test domain).

To send from your custom domain (e.g., `noreply@artistry.art`):

1. Go to [Resend Dashboard](https://resend.com)
2. **Domains** → **Add Domain**
3. Enter your domain: `artistry.art`
4. Follow **DNS verification** steps
5. Once verified, update your `.env.local`:
```
VITE_RESEND_FROM_EMAIL=noreply@artistry.art
```

---

## 🐛 Troubleshooting

### Functions won't deploy?
```bash
# Clean and rebuild
cd functions
npm run build
cd ..
firebase deploy --only functions
```

### Getting CORS errors?
- Make sure functions are fully deployed
- Check: `firebase functions:log` for actual errors

### Emails not sending?
Check console with **F12 → Console tab**:
- Error: `FirebaseError: internal` → API key not set
- Error: `unauthenticated` → User not logged in
- Error: `permission-denied` → Firestore rules issue

### Can't set secret?
Make sure Firebase CLI is updated:
```bash
npm install -g firebase-tools
firebase login
firebase use your-project-id
```

---

## ✨ Success Checklist

- [ ] Run `npm install` in functions folder
- [ ] Set `RESEND_API_KEY` secret
- [ ] Deploy Firestore rules
- [ ] Deploy Cloud Functions
- [ ] Test: Submit a quote after signing in
- [ ] Check console for success message
- [ ] Check your email for the message

**Done! Your emails are now secure and working!** 🎉

