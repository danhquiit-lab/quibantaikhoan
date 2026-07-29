export type PaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID';

export type AccountStatus = 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED';

export interface DigitalAccount {
  id: string;
  userId: string;
  service: string; // e.g. Netflix, Spotify, Canva, YouTube Premium, ChatGPT, CapCut...
  category?: string;
  email: string; // Username / email
  password: string;
  code2fa?: string;
  costPrice: number; // Giá vốn (VND)
  sellingPrice: number; // Giá bán (VND)
  purchaseDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  userId: string;
  name: string;
  phone?: string;
  email?: string;
  socialLink?: string; // Zalo, Facebook profile link
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleTransaction {
  id: string;
  userId: string;
  accountId?: string;
  accountService: string;
  accountEmail: string;
  customerId?: string;
  customerName: string;
  costPrice: number;
  sellingPrice: number;
  profit: number; // sellingPrice - costPrice
  paymentStatus: PaymentStatus;
  amountPaid: number; // Số tiền đã thanh toán
  amountDebt: number; // Số tiền còn nợ = sellingPrice - amountPaid
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface UserSettings {
  id?: string;
  userId: string;
  bankId: string; // e.g. "MB", "VCB", "TCB", "VPB", "ACB", "BIDV", "VTB"
  bankName: string; // e.g. "Ngân hàng MBBank"
  accountNo: string;
  accountName: string;
  template: string; // "compact2" | "qr_only" | "print" | "compact"
  updatedAt?: string;
}

export interface VietQRParams {
  bankId: string;
  accountNo: string;
  accountName: string;
  amount: number;
  addInfo: string;
  template?: string;
}

export interface ExpiryAlertGroup {
  expiringIn1Day: DigitalAccount[];
  expiringIn3Days: DigitalAccount[];
  expiringIn7Days: DigitalAccount[];
  expired: DigitalAccount[];
}
