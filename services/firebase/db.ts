import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  addDoc,
} from 'firebase/firestore';
import { db } from './config';

export type EmployeeType = 'official' | 'employee';

export type Employee = {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  type: EmployeeType;
};

export type ClientOwnerType = 'official' | 'employee' | 'client';

export type Client = {
  id?: string;
  userId?: string | null;
  email: string;
  usedCode: string;
  assignedOwner: string;
  ownerType: ClientOwnerType;
  discount: number;
  parentReferral?: string | null;
  timestamp?: unknown;
};

export type LogEvent = {
  eventType: string;
  metadata?: Record<string, unknown>;
  createdAt?: unknown;
};

const EMPLOYEES_COLLECTION = 'employees';
const CLIENTS_COLLECTION = 'clients';
const LOGS_COLLECTION = 'logs';

export async function getEmployeeByReferralCode(
  referralCode: string,
): Promise<Employee | null> {
  const employeesRef = collection(db, EMPLOYEES_COLLECTION);
  const q = query(
    employeesRef,
    where('referralCode', '==', referralCode),
    limit(1),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  const data = docSnap.data() as Omit<Employee, 'id'>;
  return { id: docSnap.id, ...data };
}

export async function getClientByEmailOrUserId(params: {
  email?: string;
  userId?: string;
}): Promise<Client | null> {
  const clientsRef = collection(db, CLIENTS_COLLECTION);
  const constraints = [];

  if (params.userId) {
    constraints.push(where('userId', '==', params.userId));
  } else if (params.email) {
    constraints.push(where('email', '==', params.email));
  } else {
    return null;
  }

  constraints.push(limit(1));

  const q = query(clientsRef, ...constraints);
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  const data = docSnap.data() as Omit<Client, 'id'>;
  return { id: docSnap.id, ...data };
}

export async function createOrUpdateClientReferral(client: Client): Promise<Client> {
  const clientsRef = collection(db, CLIENTS_COLLECTION);

  if (client.id) {
    const ref = doc(clientsRef, client.id);
    await setDoc(
      ref,
      {
        ...client,
        timestamp: serverTimestamp(),
      },
      { merge: true },
    );
    return client;
  }

  const docRef = await addDoc(clientsRef, {
    ...client,
    timestamp: serverTimestamp(),
  });

  return { ...client, id: docRef.id };
}

export async function getClientByReferralCode(
  referralCode: string,
): Promise<Client | null> {
  const clientsRef = collection(db, CLIENTS_COLLECTION);
  const q = query(
    clientsRef,
    where('usedCode', '==', referralCode),
    limit(1),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  const data = docSnap.data() as Omit<Client, 'id'>;
  return { id: docSnap.id, ...data };
}

export async function logEvent(event: LogEvent): Promise<void> {
  const logsRef = collection(db, LOGS_COLLECTION);
  const safeMetadata = event.metadata ?? {};

  await addDoc(logsRef, {
    eventType: event.eventType,
    metadata: safeMetadata,
    createdAt: serverTimestamp(),
  });
}

