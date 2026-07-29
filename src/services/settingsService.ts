import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserSettings } from '../types';

const COLLECTION = 'settings';
const DEMO_KEY = 'qui_danh_demo_settings';

export const DEFAULT_USER_SETTINGS: Omit<UserSettings, 'userId'> = {
  bankId: 'MB',
  bankName: 'MBBank - Ngân hàng Quân Đội',
  accountNo: '0901234567',
  accountName: 'QUI DANH PREMIUM',
  template: 'compact2'
};

export async function fetchUserSettings(userId: string): Promise<UserSettings> {
  if (!userId) return { userId, ...DEFAULT_USER_SETTINGS };

  if (userId.startsWith('demo_')) {
    const raw = localStorage.getItem(`${DEMO_KEY}_${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
    const initial = { userId, ...DEFAULT_USER_SETTINGS };
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(initial));
    return initial;
  }

  try {
    const q = query(collection(db, COLLECTION), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const docSnap = snapshot.docs[0];
      return { id: docSnap.id, ...docSnap.data() } as UserSettings;
    }
    // Return default
    return { userId, ...DEFAULT_USER_SETTINGS };
  } catch (err) {
    console.error('Error fetching settings:', err);
    return { userId, ...DEFAULT_USER_SETTINGS };
  }
}

export async function saveUserSettings(userId: string, settings: Omit<UserSettings, 'userId'>): Promise<UserSettings> {
  const now = new Date().toISOString();
  const payload = { ...settings, userId, updatedAt: now };

  if (userId.startsWith('demo_')) {
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(payload));
    return payload;
  }

  const docId = `set_${userId}`;
  const docRef = doc(db, COLLECTION, docId);
  await setDoc(docRef, payload, { merge: true });
  return { id: docId, ...payload };
}
