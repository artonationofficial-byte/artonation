import { db } from '../../services/firebase/config';
import { doc, getDoc, FirebaseError, enableNetwork, disableNetwork } from 'firebase/firestore';

export interface EmployeeData {
  handle: string;
  platform?: string;
  discount: number;
}

export interface ReferralValidationResult {
  valid: boolean;
  discount: number;
  platform: string;
  error?: string;
  isPermissionError?: boolean;
}

/**
 * Validates referral code against Firestore employees collection
 * @param referralCode - The referral code (doc ID) to validate
 * @param employeeHandle - The employee handle that must match
 * @returns Validation result with discount/platform if valid
 */
export async function validateReferralCode(
  referralCode: string,
  employeeHandle: string
): Promise<ReferralValidationResult> {
  console.log(`[ReferralValidator] Starting validation for code: ${referralCode}, handle: ${employeeHandle}`);
  
  // Verify Firebase is initialized
  if (!db) {
    const msg = 'Firebase Firestore not initialized. Check environment variables.';
    console.error('[ReferralValidator]', msg);
    return { valid: false, discount: 0, platform: '', error: msg };
  }

  // Validate inputs
  const trimmedCode = referralCode.trim().toUpperCase();
  const trimmedHandle = employeeHandle.trim();

  if (!trimmedCode) {
    const msg = 'Referral code is required';
    console.error('[ReferralValidator]', msg);
    return { valid: false, discount: 0, platform: '', error: msg };
  }

  if (!trimmedHandle) {
    const msg = 'Employee handle is required';
    console.error('[ReferralValidator]', msg);
    return { valid: false, discount: 0, platform: '', error: msg };
  }

  try {
    // Ensure network is enabled
    try {
      await enableNetwork(db);
      console.log('[ReferralValidator] Network enabled');
    } catch (err) {
      console.warn('[ReferralValidator] Could not enable network:', err);
    }

    console.log(`[ReferralValidator] Querying Firestore for employees/${trimmedCode}`);
    console.log('[ReferralValidator] DB instance:', db ? 'connected' : 'null');
    
    const employeeDocRef = doc(db, 'employees', trimmedCode);
    console.log('[ReferralValidator] Created document reference, fetching...');
    
    const employeeSnap = await getDoc(employeeDocRef);

    console.log(`[ReferralValidator] Firestore query completed. Document exists: ${employeeSnap.exists()}`);

    if (!employeeSnap.exists()) {
      const msg = `Invalid referral code: ${trimmedCode}`;
      console.warn('[ReferralValidator]', msg);
      return { valid: false, discount: 0, platform: '', error: msg };
    }

    const employeeData = employeeSnap.data() as EmployeeData;
    console.log('[ReferralValidator] Employee data retrieved:', { 
      handle: employeeData.handle, 
      platform: employeeData.platform, 
      discount: employeeData.discount 
    });

    // Validate required fields exist
    if (!employeeData.handle) {
      const msg = `Employee document missing required "handle" field`;
      console.error('[ReferralValidator]', msg);
      return { valid: false, discount: 0, platform: '', error: msg };
    }

    if (employeeData.discount === undefined || employeeData.discount === null) {
      const msg = `Employee document missing required "discount" field`;
      console.error('[ReferralValidator]', msg);
      return { valid: false, discount: 0, platform: '', error: msg };
    }

    // Validate handle matches
    if (employeeData.handle.toUpperCase() !== trimmedHandle.toUpperCase()) {
      const msg = `Employee handle mismatch. Expected: ${employeeData.handle}, Got: ${trimmedHandle}`;
      console.warn('[ReferralValidator]', msg);
      return { valid: false, discount: 0, platform: '', error: msg };
    }

    console.log('[ReferralValidator] ✅ Referral validation successful! Discount:', employeeData.discount);

    return {
      valid: true,
      discount: employeeData.discount || 0,
      platform: employeeData.platform || '',
    };
  } catch (err) {
    const error = err as FirebaseError;
    const isPermissionError = error.code === 'permission-denied';
    const isOfflineError = error.code === 'failed-precondition' || error.message?.includes('offline');

    console.error('[ReferralValidator] Firestore error:', {
      code: error.code,
      message: error.message,
      isPermissionError,
      isOfflineError,
    });

    if (isPermissionError) {
      const suggestion = `
        [Firestore Rules Issue] 
        Your Firestore rules are blocking reads from the "employees" collection.
        
        SUGGESTED RULES:
        rules_version = '2';
        service cloud.firestore {
          match /databases/{database}/documents {
            match /employees/{document=**} {
              allow read: if true;
            }
            match /clients/{uid} {
              allow create,read,update: if request.auth != null && request.auth.uid == uid;
            }
          }
        }
        
        Go to: Firebase Console → Firestore → Rules → Publish
      `;
      console.error(suggestion);
    }

    if (isOfflineError) {
      const suggestion = `
        [Firestore Offline]
        Firestore is offline or cannot connect. This usually means:
        1. Network connectivity issue
        2. Firebase not properly initialized
        3. Invalid credentials in environment variables
        
        CHECK:
        - Is internet connected?
        - Are VITE_FIREBASE_* environment variables set in .env.local?
        - Are the credentials valid for your Firebase project?
      `;
      console.error(suggestion);
    }

    return {
      valid: false,
      discount: 0,
      platform: '',
      error: `Firestore error: ${error.message}`,
      isPermissionError,
    };
  }
}
