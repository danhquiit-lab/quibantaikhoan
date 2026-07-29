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
import { Customer } from '../types';

const COLLECTION = 'customers';
const DEMO_KEY = 'qui_danh_demo_customers';

export const SAMPLE_CUSTOMERS_DATA: Omit<Customer, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Nguyễn Văn Anh',
    phone: '0901234567',
    email: 'vananh.nguyen@gmail.com',
    socialLink: 'https://facebook.com/vananh.nguyen.2026',
    notes: 'Khách hàng thân thiết mua Netflix & CapCut'
  },
  {
    name: 'Trần Thị Bình',
    phone: '0987654321',
    email: 'binhtran@gmail.com',
    socialLink: 'Zalo: 0987654321',
    notes: 'Khách mua Spotify Family'
  },
  {
    name: 'Lê Hoàng Cường',
    phone: '0912345678',
    email: 'cuong.le@gmail.com',
    socialLink: 'Zalo: 0912345678',
    notes: 'Khách mua ChatGPT Plus - Thanh toán đều đặn'
  },
  {
    name: 'Phạm Minh Đức',
    phone: '0933445566',
    email: 'duc.pham@gmail.com',
    socialLink: 'FB: DucPhamDesigner',
    notes: 'Designer tự do, hay hỏi mua Canva & Adobe'
  },
  {
    name: 'Vũ Thanh Em',
    phone: '0977889900',
    email: 'thanhem.vu@gmail.com',
    socialLink: 'Zalo: 0977889900',
    notes: 'Đang nợ tiền gói YouTube 1 năm'
  }
];

export async function fetchCustomers(userId: string): Promise<Customer[]> {
  if (!userId) return [];

  if (userId.startsWith('demo_')) {
    const raw = localStorage.getItem(`${DEMO_KEY}_${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
    const initial = SAMPLE_CUSTOMERS_DATA.map((cust, idx) => ({
      ...cust,
      id: `demo_cust_${idx + 1}`,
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
    const list: Customer[] = [];
    snapshot.forEach(doc => {
      list.push({ id: doc.id, ...doc.data() } as Customer);
    });
    return list;
  } catch (err) {
    console.error('Error fetching customers:', err);
    throw err;
  }
}

export async function createCustomer(userId: string, data: Omit<Customer, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
  const now = new Date().toISOString();

  if (userId.startsWith('demo_')) {
    const current = await fetchCustomers(userId);
    const newCust: Customer = {
      ...data,
      id: `demo_cust_${Date.now()}`,
      userId,
      createdAt: now,
      updatedAt: now
    };
    const updated = [newCust, ...current];
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return newCust;
  }

  const payload = { ...data, userId, createdAt: now, updatedAt: now };
  const docRef = await addDoc(collection(db, COLLECTION), payload);
  return { id: docRef.id, ...payload };
}

export async function updateCustomer(userId: string, customerId: string, data: Partial<Customer>): Promise<void> {
  const now = new Date().toISOString();

  if (userId.startsWith('demo_')) {
    const current = await fetchCustomers(userId);
    const updated = current.map(c => c.id === customerId ? { ...c, ...data, updatedAt: now } : c);
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return;
  }

  const docRef = doc(db, COLLECTION, customerId);
  await updateDoc(docRef, { ...data, updatedAt: now });
}

export async function deleteCustomer(userId: string, customerId: string): Promise<void> {
  if (userId.startsWith('demo_')) {
    const current = await fetchCustomers(userId);
    const updated = current.filter(c => c.id !== customerId);
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return;
  }

  const docRef = doc(db, COLLECTION, customerId);
  await deleteDoc(docRef);
}

export async function seedSampleCustomers(userId: string): Promise<Customer[]> {
  const now = new Date().toISOString();
  if (userId.startsWith('demo_')) {
    const seeded = SAMPLE_CUSTOMERS_DATA.map((c, idx) => ({
      ...c,
      id: `demo_cust_${Date.now()}_${idx}`,
      userId,
      createdAt: now,
      updatedAt: now
    }));
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(seeded));
    return seeded;
  }

  const list: Customer[] = [];
  for (const cust of SAMPLE_CUSTOMERS_DATA) {
    const payload = { ...cust, userId, createdAt: now, updatedAt: now };
    const docRef = await addDoc(collection(db, COLLECTION), payload);
    list.push({ id: docRef.id, ...payload });
  }
  return list;
}
