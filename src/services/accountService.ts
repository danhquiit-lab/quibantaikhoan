import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DigitalAccount } from '../types';

const COLLECTION = 'accounts';

// In-memory / LocalStorage cache for Demo mode
const DEMO_KEY = 'qui_danh_demo_accounts';

export const SAMPLE_ACCOUNTS_DATA: Omit<DigitalAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[] = [
  {
    service: 'Netflix Premium 4K',
    category: 'Giải trí',
    email: 'netflix.vipo1@gmail.com',
    password: 'PassNetflix@2026',
    code2fa: 'JBSWY3DPEHPK3PXP',
    costPrice: 65000,
    sellingPrice: 110000,
    purchaseDate: '2026-07-01',
    expiryDate: '2026-08-01',
    customerName: 'Nguyễn Văn Anh',
    customerPhone: '0901234567',
    notes: 'Khách VIP - Đã trả tiền, gia hạn mỗi tháng'
  },
  {
    service: 'Spotify Premium 1 Năm',
    category: 'Giải trí',
    email: 'spotify.family99@gmail.com',
    password: 'MusicLove#88',
    code2fa: '',
    costPrice: 180000,
    sellingPrice: 350000,
    purchaseDate: '2026-01-15',
    expiryDate: '2026-07-30', // Sắp hết hạn (còn 2 ngày)
    customerName: 'Trần Thị Bình',
    customerPhone: '0987654321',
    notes: 'Gia hạn gói Family slot 3'
  },
  {
    service: 'ChatGPT Plus (GPT-4o)',
    category: 'AI Tool',
    email: 'chatgpt.pro2026@gmail.com',
    password: 'OpenAI2026!Sec',
    code2fa: 'HXDM4V76T289A3BQ',
    costPrice: 380000,
    sellingPrice: 520000,
    purchaseDate: '2026-07-10',
    expiryDate: '2026-08-10',
    customerName: 'Lê Hoàng Cường',
    customerPhone: '0912345678',
    notes: 'Cung cấp cookie đăng nhập dự phòng'
  },
  {
    service: 'Canva Pro 1 Năm',
    category: 'Đồ họa',
    email: 'canva.design.team@gmail.com',
    password: 'CanvaPro#Year2026',
    code2fa: '',
    costPrice: 120000,
    sellingPrice: 250000,
    purchaseDate: '2025-07-25',
    expiryDate: '2026-07-25', // Đã hết hạn
    customerName: 'Phạm Minh Đức',
    customerPhone: '0933445566',
    notes: 'Chưa gia hạn'
  },
  {
    service: 'YouTube Premium 1 Năm',
    category: 'Giải trí',
    email: 'ytb.family.vip@gmail.com',
    password: 'NoAdsYouTube#99',
    code2fa: '',
    costPrice: 220000,
    sellingPrice: 390000,
    purchaseDate: '2026-07-01',
    expiryDate: '2026-07-29', // Cảnh báo hết hạn trong 1 ngày!
    customerName: 'Vũ Thanh Em',
    customerPhone: '0977889900',
    notes: 'Cần gửi nhắc nhở chuyển khoản gia hạn'
  },
  {
    service: 'CapCut Pro 1 Năm',
    category: 'Video Edit',
    email: 'capcut.editor.pro@gmail.com',
    password: 'EditProCapcut@2026',
    code2fa: '',
    costPrice: 250000,
    sellingPrice: 450000,
    purchaseDate: '2026-07-15',
    expiryDate: '2026-08-15',
    customerName: 'Nguyễn Văn Anh',
    customerPhone: '0901234567',
    notes: 'Mua kèm Netflix được giảm 20k'
  }
];

export async function fetchAccounts(userId: string): Promise<DigitalAccount[]> {
  if (!userId) return [];

  if (userId.startsWith('demo_')) {
    const raw = localStorage.getItem(`${DEMO_KEY}_${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
    // Seed initial demo data
    const initial = SAMPLE_ACCOUNTS_DATA.map((acc, idx) => ({
      ...acc,
      id: `demo_acc_${idx + 1}`,
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(initial));
    return initial;
  }

  try {
    const q = query(collection(db, COLLECTION), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const list: DigitalAccount[] = [];
    snapshot.forEach(doc => {
      list.push({ id: doc.id, ...doc.data() } as DigitalAccount);
    });
    return list;
  } catch (err) {
    console.error('Error fetching accounts from Firestore:', err);
    throw err;
  }
}

export async function createAccount(userId: string, data: Omit<DigitalAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<DigitalAccount> {
  const now = new Date().toISOString();
  
  if (userId.startsWith('demo_')) {
    const current = await fetchAccounts(userId);
    const newAcc: DigitalAccount = {
      ...data,
      id: `demo_acc_${Date.now()}`,
      userId,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [newAcc, ...current];
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return newAcc;
  }

  const payload = {
    ...data,
    userId,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(collection(db, COLLECTION), payload);
  return { id: docRef.id, ...payload };
}

export async function updateAccount(userId: string, accountId: string, data: Partial<DigitalAccount>): Promise<void> {
  const now = new Date().toISOString();

  if (userId.startsWith('demo_')) {
    const current = await fetchAccounts(userId);
    const updated = current.map(acc => acc.id === accountId ? { ...acc, ...data, updatedAt: now } : acc);
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return;
  }

  const docRef = doc(db, COLLECTION, accountId);
  await updateDoc(docRef, { ...data, updatedAt: now });
}

export async function deleteAccount(userId: string, accountId: string): Promise<void> {
  if (userId.startsWith('demo_')) {
    const current = await fetchAccounts(userId);
    const updated = current.filter(acc => acc.id !== accountId);
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return;
  }

  const docRef = doc(db, COLLECTION, accountId);
  await deleteDoc(docRef);
}

export async function seedSampleAccounts(userId: string): Promise<DigitalAccount[]> {
  const now = new Date().toISOString();
  
  if (userId.startsWith('demo_')) {
    const seeded = SAMPLE_ACCOUNTS_DATA.map((acc, idx) => ({
      ...acc,
      id: `demo_acc_${Date.now()}_${idx}`,
      userId,
      createdAt: now,
      updatedAt: now
    }));
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(seeded));
    return seeded;
  }

  const createdList: DigitalAccount[] = [];
  for (const acc of SAMPLE_ACCOUNTS_DATA) {
    const payload = { ...acc, userId, createdAt: now, updatedAt: now };
    const docRef = await addDoc(collection(db, COLLECTION), payload);
    createdList.push({ id: docRef.id, ...payload });
  }
  return createdList;
}

export async function clearAllAccounts(userId: string): Promise<void> {
  if (userId.startsWith('demo_')) {
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify([]));
    return;
  }

  const q = query(collection(db, COLLECTION), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  const batch = writeBatch(db);
  snapshot.forEach(docSnap => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
}
