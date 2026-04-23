import { db } from './config';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';

export interface ClientData {
  email: string;
  discountType: 'website' | 'referral';
  discountPercentage: number;
  referralCode?: string;
  employeeHandle?: string;
  userId?: string;
}

/**
 * Save client data to Firebase clients collection
 * Supports both website discount (5%) and referral code paths
 */
export const saveClientData = async (clientData: ClientData) => {
  try {
    console.log('[clientService] Starting client data save...', clientData);
    console.log('[clientService] Database instance:', db);

    const clientsCollection = collection(db, 'clients');
    console.log('[clientService] Collection reference created:', clientsCollection);

    // Prepare data to save
    const dataToSave: any = {
      email: clientData.email,
      discountType: clientData.discountType,
      discount: clientData.discountPercentage,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Add optional fields if provided
    if (clientData.userId) {
      dataToSave.userId = clientData.userId;
    }
    if (clientData.referralCode) {
      dataToSave.referralCode = clientData.referralCode;
    }
    if (clientData.employeeHandle) {
      dataToSave.employeeHandle = clientData.employeeHandle;
    }

    console.log('[clientService] Data to save:', dataToSave);

    const docRef = await addDoc(clientsCollection, dataToSave);

    console.log('[clientService] ✅ Client saved successfully with ID:', docRef.id);

    return {
      success: true,
      clientId: docRef.id,
      message: 'Client saved successfully',
    };
  } catch (error) {
    console.error('[clientService] ❌ Error saving client:', error);
    
    let errorMessage = 'Unknown error occurred';
    
    if (error instanceof Error) {
      errorMessage = error.message;
      console.error('[clientService] Error details:', {
        message: error.message,
        code: (error as any).code,
        name: error.name,
      });
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
};

/**
 * Verify employee handle exists and get discount percentage
 */
export const verifyEmployeeHandle = async (employeeHandle: string) => {
  try {
    console.log('[clientService] Verifying employee handle:', employeeHandle);
    
    const employeesCollection = collection(db, 'employees');
    const q = query(employeesCollection, where('handle', '==', employeeHandle));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      console.log('[clientService] Employee handle not found');
      return { valid: false };
    }

    const employeeData = querySnapshot.docs[0].data();
    console.log('[clientService] Employee found:', employeeData);

    return {
      valid: true,
      employeeId: querySnapshot.docs[0].id,
      employeeData,
      discount: employeeData.discount || 10,
    };
  } catch (error) {
    console.error('[clientService] Error verifying employee:', error);
    return { valid: false, error };
  }
};

/**
 * Record discount usage when customer uses their discount code
 */
export const recordDiscountUsage = async (
  customerId: string,
  orderDetails: {
    orderId: string;
    amount: number;
    discountAmount: number;
    service: string;
  }
) => {
  try {
    const discountUsageCollection = collection(db, 'discountUsage');

    const docRef = await addDoc(discountUsageCollection, {
      customerId,
      orderId: orderDetails.orderId,
      originalAmount: orderDetails.amount,
      discountAmount: orderDetails.discountAmount,
      finalAmount: orderDetails.amount - orderDetails.discountAmount,
      service: orderDetails.service,
      usedAt: serverTimestamp(),
    });

    console.log('[customerService] Discount usage recorded:', docRef.id);

    return { success: true, usageId: docRef.id };
  } catch (error) {
    console.error('[customerService] Error recording discount usage:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
