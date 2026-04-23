# 🚀 Quick Deployment Commands

## Execute these commands in PowerShell (one at a time):

### 1. Install function dependencies
```powershell
cd functions
npm install
cd ..
```

### 2. Set your Resend API key in Firebase Secrets
```powershell
firebase functions:secrets:set RESEND_API_KEY
```
**When prompted, paste:**
```
re_bbqETpeL_FHab3e44nCqKi8rtPhgfD7eV
```

### 3. Deploy Firestore security rules
```powershell
firebase deploy --only firestore:rules
```

### 4. Deploy Cloud Functions (includes Resend email function)
```powershell
firebase deploy --only functions
```

### 5. Check deployment status
```powershell
firebase functions:log
```

---

## ✅ You'll see this on success:

```
✓ firestore:rules deployed successfully
✓ functions deployed successfully

Functions deployed to project referral-platform-85ee2:
  - sendEmailViaResend
  - getTawkSecureHash
  - logTawkEvent
```

---

## 🧪 Then test:

1. Go to http://localhost:3000
2. Sign in with any account
3. Submit a quote form
4. Open **browser console (F12)** and look for:
   ```
   [Resend] Quote request email sent successfully
   ```

---

## ❌ If you see errors:

### "no such file or directory"
- Make sure you're in the workspace root folder
- Check that `functions` folder exists

### "RESEND_API_KEY not found"
- The secret deployment failed
- Run again: `firebase functions:secrets:set RESEND_API_KEY`

### "FirebaseError: internal"
- Secrets not loaded in function
- Redeploy: `firebase deploy --only functions`

---

**Need help?** Check console errors with:
```powershell
firebase functions:log --follow
```
