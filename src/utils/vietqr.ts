import { VietQRParams } from '../types';

export interface BankInfo {
  id: string; // Short code e.g. MB, VCB
  bin: string; // Bank BIN
  name: string; // Full name
  shortName: string;
}

export const VIETNAM_BANKS: BankInfo[] = [
  { id: 'MB', bin: '970422', shortName: 'MBBank', name: 'Ngân hàng Quân Đội' },
  { id: 'VCB', bin: '970436', shortName: 'Vietcombank', name: 'Ngân hàng Ngoại Thương Việt Nam' },
  { id: 'TCB', bin: '970407', shortName: 'Techcombank', name: 'Ngân hàng Kỹ Thương Việt Nam' },
  { id: 'VPB', bin: '970432', shortName: 'VPBank', name: 'Ngân hàng Việt Nam Thịnh Vượng' },
  { id: 'ACB', bin: '970416', shortName: 'ACB', name: 'Ngân hàng Á Châu' },
  { id: 'BIDV', bin: '970418', shortName: 'BIDV', name: 'Ngân hàng Đầu tư và Phát triển Việt Nam' },
  { id: 'VTB', bin: '970415', shortName: 'VietinBank', name: 'Ngân hàng Công Thương Việt Nam' },
  { id: 'TPB', bin: '970423', shortName: 'TPBank', name: 'Ngân hàng Tiên Phong' },
  { id: 'STB', bin: '970403', shortName: 'Sacombank', name: 'Ngân hàng Sài Gòn Thương Tín' },
  { id: 'HDB', bin: '970437', shortName: 'HDBank', name: 'Ngân hàng Phát triển TP.HCM' },
  { id: 'OCB', bin: '970448', shortName: 'OCB', name: 'Ngân hàng Phương Đông' },
  { id: 'VIB', bin: '970441', shortName: 'VIB', name: 'Ngân hàng Quốc Tế' },
  { id: 'MSB', bin: '970426', shortName: 'MSB', name: 'Ngân hàng Hàng Hải' },
  { id: 'EIB', bin: '970431', shortName: 'Eximbank', name: 'Ngân hàng Xuất Nhập Khẩu' },
  { id: 'SHB', bin: '970443', shortName: 'SHB', name: 'Ngân hàng Sài Gòn - Hà Nội' },
  { id: 'NAB', bin: '970428', shortName: 'NamABank', name: 'Ngân hàng Nam Á' },
  { id: 'VBA', bin: '970405', shortName: 'Agribank', name: 'Ngân hàng Nông nghiệp và PTNT Việt Nam' },
];

/**
 * Generate VietQR Image URL (100% Free Service by VietQR)
 * Format: https://img.vietqr.io/image/<BANK_ID>-<ACCOUNT_NO>-<TEMPLATE>.png?amount=<AMOUNT>&addInfo=<ADD_INFO>&accountName=<ACCOUNT_NAME>
 */
export function getVietQRImageUrl(params: VietQRParams): string {
  const { bankId, accountNo, accountName, amount, addInfo, template = 'compact2' } = params;
  
  const cleanBank = encodeURIComponent(bankId || 'MB');
  const cleanAcc = encodeURIComponent(accountNo || '');
  const cleanTemplate = encodeURIComponent(template);
  const cleanAmount = Math.max(0, Math.round(amount || 0));
  const cleanInfo = encodeURIComponent(addInfo || 'Thanh toan tai khoan');
  const cleanName = encodeURIComponent(accountName || '');

  return `https://img.vietqr.io/image/${cleanBank}-${cleanAcc}-${cleanTemplate}.png?amount=${cleanAmount}&addInfo=${cleanInfo}&accountName=${cleanName}`;
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
}

export function getDaysRemaining(expiryDateStr: string): number {
  if (!expiryDateStr) return 0;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  
  const diffTime = exp.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getAccountStatus(expiryDateStr: string): 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED' {
  const days = getDaysRemaining(expiryDateStr);
  if (days <= 0) return 'EXPIRED';
  if (days <= 7) return 'EXPIRING_SOON';
  return 'ACTIVE';
}

/**
 * Export array of objects to CSV file
 */
export function exportToCSV(filename: string, rows: Record<string, any>[]) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    '\uFEFF' + headers.join(','), // UTF-8 BOM
    ...rows.map(row =>
      headers
        .map(fieldName => {
          let val = row[fieldName] ?? '';
          if (typeof val === 'string') {
            val = `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        })
        .join(',')
    )
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Backup full database object to JSON
 */
export function exportToJSON(filename: string, data: any) {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
