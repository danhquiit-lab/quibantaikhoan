import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SaleTransaction, PaymentStatus } from '../types';

const COLLECTION = 'transactions';
const DEMO_KEY = 'qui_danh_demo_transactions';

export const SAMPLE_TRANSACTIONS_DATA: Omit<SaleTransaction, 'id' | 'userId' | 'createdAt'>[] = [
  {
    accountService: 'Netflix Premium 4K',
    accountEmail: 'netflix.vipo1@gmail.com',
    customerName: 'Nguyễn Văn Anh',
    costPrice: 65000,
    sellingPrice: 110000,
    profit: 45000,
    paymentStatus: 'PAID',
    amountPaid: 110000,
    amountDebt: 0,
    date: '2026-07-01',
    notes: 'Khách chuyển khoản MBBank full 110k'
  },
  {
    accountService: 'ChatGPT Plus (GPT-4o)',
    accountEmail: 'chatgpt.pro2026@gmail.com',
    customerName: 'Lê Hoàng Cường',
    costPrice: 380000,
    sellingPrice: 520000,
    profit: 140000,
    paymentStatus: 'PAID',
    amountPaid: 520000,
    amountDebt: 0,
    date: '2026-07-10',
    notes: 'Khách chuyển khoản Vietcombank'
  },
  {
    accountService: 'YouTube Premium 1 Năm',
    accountEmail: 'ytb.family.vip@gmail.com',
    customerName: 'Vũ Thanh Em',
    costPrice: 220000,
    sellingPrice: 390000,
    profit: 170000,
    paymentStatus: 'UNPAID',
    amountPaid: 0,
    amountDebt: 390000,
    date: '2026-07-20',
    notes: 'Khách hẹn đầu tháng 8 nhận lương trả'
  },
  {
    accountService: 'Spotify Premium 1 Năm',
    accountEmail: 'spotify.family99@gmail.com',
    customerName: 'Trần Thị Bình',
    costPrice: 180000,
    sellingPrice: 350000,
    profit: 170000,
    paymentStatus: 'PARTIAL',
    amountPaid: 200000,
    amountDebt: 150000,
    date: '2026-07-15',
    notes: 'Đã cọc 200k, còn thiếu 150k'
  },
  {
    accountService: 'CapCut Pro 1 Năm',
    accountEmail: 'capcut.editor.pro@gmail.com',
    customerName: 'Nguyễn Văn Anh',
    costPrice: 250000,
    sellingPrice: 450000,
    profit: 200000,
    paymentStatus: 'PAID',
    amountPaid: 450000,
    amountDebt: 0,
    date: '2026-07-15',
    notes: 'Đã nhận đủ 450k'
  }
];

export async function fetchTransactions(userId: string): Promise<SaleTransaction[]> {
  if (!userId) return [];

  if (userId.startsWith('demo_')) {
    const raw = localStorage.getItem(`${DEMO_KEY}_${userId}`);
    if (raw) {
      return JSON.parse(raw);
    }
    const initial = SAMPLE_TRANSACTIONS_DATA.map((tx, idx) => ({
      ...tx,
      id: `demo_tx_${idx + 1}`,
      userId,
      createdAt: new Date().toISOString()
    }));
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(initial));
    return initial;
  }

  try {
    const q = query(collection(db, COLLECTION), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const list: SaleTransaction[] = [];
    snapshot.forEach(doc => {
      list.push({ id: doc.id, ...doc.data() } as SaleTransaction);
    });
    return list;
  } catch (err) {
    console.error('Error fetching transactions:', err);
    throw err;
  }
}

export async function createTransaction(
  userId: string,
  data: Omit<SaleTransaction, 'id' | 'userId' | 'createdAt' | 'profit' | 'amountDebt'>
): Promise<SaleTransaction> {
  const now = new Date().toISOString();
  const sellingPrice = data.sellingPrice || 0;
  const costPrice = data.costPrice || 0;
  const amountPaid = data.amountPaid || 0;
  
  const profit = sellingPrice - costPrice;
  const amountDebt = Math.max(0, sellingPrice - amountPaid);
  
  let paymentStatus: PaymentStatus = data.paymentStatus;
  if (amountPaid >= sellingPrice) {
    paymentStatus = 'PAID';
  } else if (amountPaid > 0) {
    paymentStatus = 'PARTIAL';
  } else {
    paymentStatus = 'UNPAID';
  }

  const payload: Omit<SaleTransaction, 'id'> = {
    ...data,
    userId,
    profit,
    amountPaid,
    amountDebt,
    paymentStatus,
    createdAt: now
  };

  if (userId.startsWith('demo_')) {
    const current = await fetchTransactions(userId);
    const newTx: SaleTransaction = {
      ...payload,
      id: `demo_tx_${Date.now()}`
    };
    const updated = [newTx, ...current];
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return newTx;
  }

  const docRef = await addDoc(collection(db, COLLECTION), payload);
  return { id: docRef.id, ...payload };
}

export async function markTransactionPaid(
  userId: string,
  txId: string,
  newAmountPaid?: number
): Promise<void> {
  const currentTxs = await fetchTransactions(userId);
  const target = currentTxs.find(t => t.id === txId);
  if (!target) return;

  const totalSelling = target.sellingPrice;
  const finalPaid = newAmountPaid !== undefined ? newAmountPaid : totalSelling;
  const finalDebt = Math.max(0, totalSelling - finalPaid);
  let status: PaymentStatus = 'PAID';
  if (finalPaid <= 0) status = 'UNPAID';
  else if (finalPaid < totalSelling) status = 'PARTIAL';

  if (userId.startsWith('demo_')) {
    const updated = currentTxs.map(t =>
      t.id === txId
        ? {
            ...t,
            amountPaid: finalPaid,
            amountDebt: finalDebt,
            paymentStatus: status
          }
        : t
    );
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return;
  }

  const docRef = doc(db, COLLECTION, txId);
  await updateDoc(docRef, {
    amountPaid: finalPaid,
    amountDebt: finalDebt,
    paymentStatus: status
  });
}

export async function deleteTransaction(userId: string, txId: string): Promise<void> {
  if (userId.startsWith('demo_')) {
    const current = await fetchTransactions(userId);
    const updated = current.filter(t => t.id !== txId);
    localStorage.setItem(`${DEMO_KEY}_${userId}`, JSON.stringify(updated));
    return;
  }

  const docRef = doc(db, COLLECTION, txId);
  await deleteDoc(docRef);
}
