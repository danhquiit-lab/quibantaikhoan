import React, { useState } from 'react';
import {
  Settings,
  Building2,
  QrCode,
  Download,
  Upload,
  Database,
  Lock,
  Globe,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  FileSpreadsheet
} from 'lucide-react';
import { UserSettings, DigitalAccount, Customer, SaleTransaction } from '../types';
import { VIETNAM_BANKS, getVietQRImageUrl, exportToCSV, exportToJSON } from '../utils/vietqr';
import { useAuth } from '../context/AuthContext';

interface SettingsTabProps {
  settings: UserSettings;
  onSaveSettings: (settings: Omit<UserSettings, 'userId'>) => Promise<void>;
  accounts: DigitalAccount[];
  customers: Customer[];
  transactions: SaleTransaction[];
  onSeedSampleData: () => Promise<void>;
  onClearSampleData: () => Promise<void>;
  onRestoreFromJSON: (data: { accounts: any[]; customers: any[]; transactions: any[] }) => Promise<void>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onSaveSettings,
  accounts,
  customers,
  transactions,
  onSeedSampleData,
  onClearSampleData,
  onRestoreFromJSON
}) => {
  const { user, changePassword, demoMode } = useAuth();

  // VietQR Form
  const [bankForm, setBankForm] = useState({
    bankId: settings.bankId || 'MB',
    bankName: settings.bankName || 'Ngân hàng Quân Đội',
    accountNo: settings.accountNo || '',
    accountName: settings.accountName || '',
    template: settings.template || 'compact2'
  });
  const [bankSavedMsg, setBankSavedMsg] = useState(false);

  // Change Password
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Seed / Clear state
  const [seeding, setSeeding] = useState(false);
  const [clearing, setClearing] = useState(false);

  // Active guide tab
  const [activeGuideTab, setActiveGuideTab] = useState<'FIREBASE' | 'VERCEL' | 'FREE_NOTE'>('FIREBASE');

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings(bankForm);
    setBankSavedMsg(true);
    setTimeout(() => setBankSavedMsg(false), 3000);
  };

  const handleSelectBank = (bankId: string) => {
    const b = VIETNAM_BANKS.find(x => x.id === bankId);
    if (b) {
      setBankForm(prev => ({
        ...prev,
        bankId: b.id,
        bankName: `${b.shortName} - ${b.name}`
      }));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPass !== confirmPass) {
      setPassMsg({ type: 'error', text: 'Mật khẩu xác nhận không trùng khớp.' });
      return;
    }
    if (newPass.length < 6) {
      setPassMsg({ type: 'error', text: 'Mật khẩu tối thiểu 6 ký tự.' });
      return;
    }

    try {
      await changePassword(newPass);
      setPassMsg({ type: 'success', text: 'Đã đổi mật khẩu thành công!' });
      setNewPass('');
      setConfirmPass('');
    } catch (e: any) {
      setPassMsg({ type: 'error', text: e?.message || 'Đổi mật khẩu thất bại.' });
    }
  };

  // Export CSV Handlers
  const handleExportAccountsCSV = () => {
    const formatted = accounts.map(a => ({
      DichVu: a.service,
      DanhMuc: a.category || '',
      Email: a.email,
      MatKhau: a.password,
      Ma2FA: a.code2fa || '',
      GiaVon: a.costPrice,
      GiaBan: a.sellingPrice,
      NgayMua: a.purchaseDate,
      NgayHetHan: a.expiryDate,
      KhachHang: a.customerName || '',
      GhiChu: a.notes || ''
    }));
    exportToCSV('Danh_sach_tai_khoan_Qui_Danh', formatted);
  };

  const handleExportTransactionsCSV = () => {
    const formatted = transactions.map(t => ({
      NgayBan: t.date,
      DichVu: t.accountService,
      Email: t.accountEmail,
      KhachHang: t.customerName,
      GiaVon: t.costPrice,
      GiaBan: t.sellingPrice,
      LoiNhuan: t.profit,
      DaThanhToan: t.amountPaid,
      ConNo: t.amountDebt,
      TrangThai: t.paymentStatus
    }));
    exportToCSV('Bao_cao_doanh_thu_Qui_Danh', formatted);
  };

  const handleBackupFullJSON = () => {
    exportToJSON('Qui_Danh_Premium_Database', {
      accounts,
      customers,
      transactions,
      settings: bankForm,
      backupDate: new Date().toISOString()
    });
  };

  const handleRestoreJSONFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async event => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json && (json.accounts || json.customers || json.transactions)) {
          if (window.confirm('Khôi phục từ file JSON sẽ thêm dữ liệu vào tài khoản hiện tại. Bạn có chắc chắn?')) {
            await onRestoreFromJSON({
              accounts: json.accounts || [],
              customers: json.customers || [],
              transactions: json.transactions || []
            });
            alert('Khôi phục dữ liệu từ JSON thành công!');
          }
        } else {
          alert('File JSON không đúng định dạng dữ liệu sao lưu Qui Danh Premium!');
        }
      } catch (err) {
        alert('Lỗi đọc file JSON!');
      }
    };
    reader.readAsText(file);
  };

  const previewQRUrl = getVietQRImageUrl({
    bankId: bankForm.bankId,
    accountNo: bankForm.accountNo || '0901234567',
    accountName: bankForm.accountName || 'QUI DANH PREMIUM',
    amount: 100000,
    addInfo: 'DEMO CHUYEN KHOAN',
    template: bankForm.template
  });

  return (
    <div className="space-y-8">
      {/* 1. VietQR Configuration Section */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="p-2.5 bg-teal-500/10 rounded-xl text-teal-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-lg">Cài Đặt Ngân Hàng & VietQR (Miễn Phí)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Cấu hình tài khoản nhận tiền chuyển khoản để tự động tạo mã VietQR có số tiền & nội dung
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSaveBank} className="lg:col-span-2 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Chọn ngân hàng nhận tiền
              </label>
              <select
                value={bankForm.bankId}
                onChange={e => handleSelectBank(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
              >
                {VIETNAM_BANKS.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.shortName} - {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Số tài khoản <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 0901234567"
                  value={bankForm.accountNo}
                  onChange={e => setBankForm({ ...bankForm, accountNo: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-cyan-300 font-mono font-semibold focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tên chủ tài khoản (Viết hoa không dấu) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="QUI DANH PREMIUM"
                  value={bankForm.accountName}
                  onChange={e => setBankForm({ ...bankForm, accountName: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2.5 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 uppercase font-semibold focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Mẫu mã VietQR
              </label>
              <select
                value={bankForm.template}
                onChange={e => setBankForm({ ...bankForm, template: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
              >
                <option value="compact2">Compact 2 (Khuyên dùng - Nhỏ gọn kèm STK)</option>
                <option value="compact">Compact (Nhỏ kèm logo ngân hàng)</option>
                <option value="qr_only">QR Only (Chỉ có hình mã QR)</option>
                <option value="print">Print (Mẫu khung lớn in ấn)</option>
              </select>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm rounded-xl transition shadow-[0_0_12px_rgba(20,184,166,0.3)] flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Lưu cấu hình VietQR</span>
              </button>

              {bankSavedMsg && (
                <span className="text-xs text-teal-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Đã lưu thông tin ngân hàng!
                </span>
              )}
            </div>
          </form>

          {/* Live Preview Box */}
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-semibold uppercase text-slate-400 mb-3">
              Xem trước mã QR mẫu
            </span>
            <div className="p-2 bg-white rounded-xl border shadow-md">
              <img src={previewQRUrl} alt="VietQR Preview" className="w-48 h-auto object-contain mx-auto" />
            </div>
            <p className="text-[11px] text-slate-500 mt-3">
              Mã QR mẫu 100.000 ₫ với nội dung DEMO CHUYEN KHOAN
            </p>
          </div>
        </div>
      </div>

      {/* 2. Data Export & Backup Section */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-lg">Xuất & Sao Lưu Dữ Liệu (Miễn Phí)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Xuất báo cáo CSV hoặc tải file sao lưu JSON về máy tính
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={handleExportAccountsCSV}
            className="p-4 bg-[#0B1120] border border-slate-800 hover:border-teal-500/50 rounded-2xl text-left transition space-y-2 group"
          >
            <div className="p-2 bg-teal-500/10 w-fit rounded-xl text-teal-400 group-hover:scale-110 transition">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-slate-200 text-sm">Xuất Excel CSV Tài khoản</h4>
            <p className="text-xs text-slate-400">Tải danh sách {accounts.length} tài khoản số ra file CSV</p>
          </button>

          <button
            onClick={handleExportTransactionsCSV}
            className="p-4 bg-[#0B1120] border border-slate-800 hover:border-cyan-500/50 rounded-2xl text-left transition space-y-2 group"
          >
            <div className="p-2 bg-cyan-500/10 w-fit rounded-xl text-cyan-400 group-hover:scale-110 transition">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-slate-200 text-sm">Xuất Excel CSV Doanh thu</h4>
            <p className="text-xs text-slate-400">Tải nhật ký {transactions.length} đơn bán ra file CSV</p>
          </button>

          <button
            onClick={handleBackupFullJSON}
            className="p-4 bg-[#0B1120] border border-slate-800 hover:border-teal-500/50 rounded-2xl text-left transition space-y-2 group"
          >
            <div className="p-2 bg-teal-500/10 w-fit rounded-xl text-teal-400 group-hover:scale-110 transition">
              <Download className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-slate-200 text-sm">Sao lưu toàn bộ (JSON)</h4>
            <p className="text-xs text-slate-400">Tải file backup JSON bao gồm tất cả dữ liệu</p>
          </button>

          <label className="p-4 bg-[#0B1120] border border-slate-800 hover:border-amber-500/50 rounded-2xl text-left transition space-y-2 cursor-pointer group">
            <div className="p-2 bg-amber-500/10 w-fit rounded-xl text-amber-400 group-hover:scale-110 transition">
              <Upload className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-slate-200 text-sm">Khôi phục từ file JSON</h4>
            <p className="text-xs text-slate-400">Nhập lại dữ liệu từ file sao lưu JSON</p>
            <input type="file" accept=".json" onChange={handleRestoreJSONFile} className="hidden" />
          </label>
        </div>

        {/* Sample Data Controls */}
        <div className="mt-6 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-0.5 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">Quản lý dữ liệu mẫu (Sample Data)</p>
            <p>Nạp hoặc xóa sạch dữ liệu mẫu demo bất kỳ lúc nào.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={async () => {
                setSeeding(true);
                await onSeedSampleData();
                setSeeding(false);
              }}
              disabled={seeding}
              className="px-4 py-2 rounded-xl bg-[#0B1120] hover:bg-slate-800 text-slate-200 text-xs font-semibold transition border border-slate-800 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-teal-400 ${seeding ? 'animate-spin' : ''}`} />
              <span>Nạp lại dữ liệu mẫu</span>
            </button>

            <button
              onClick={async () => {
                if (window.confirm('Xóa tất cả dữ liệu tài khoản hiện tại của bạn? Thao tác không thể hoàn tác.')) {
                  setClearing(true);
                  await onClearSampleData();
                  setClearing(false);
                }
              }}
              disabled={clearing}
              className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold transition border border-rose-500/30 flex items-center gap-1.5"
            >
              <span>Xóa sạch dữ liệu mẫu</span>
            </button>
          </div>
        </div>
      </div>



      {/* 4. Deployment & Firebase Guide Section */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-lg">
              Hướng Dẫn Triển Khai Vercel & Firebase Miễn Phí 100%
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Các bước kết nối Firebase gõ miễn phí và đưa ứng dụng lên Vercel công khai
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveGuideTab('FIREBASE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeGuideTab === 'FIREBASE'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Kết nối Firebase Miễn Phí
          </button>
          <button
            onClick={() => setActiveGuideTab('VERCEL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeGuideTab === 'VERCEL'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Triển khai Vercel
          </button>
          <button
            onClick={() => setActiveGuideTab('FREE_NOTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeGuideTab === 'FREE_NOTE'
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Cam kết Miễn phí 100%
          </button>
        </div>

        {/* Guide Contents */}
        <div className="bg-[#06090F] p-5 rounded-2xl border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed space-y-3 font-sans">
          {activeGuideTab === 'FIREBASE' && (
            <>
              <h4 className="font-bold text-amber-300 text-base">Hướng Dẫn Kết Nối Firebase (Gói Spark - 100% Miễn Phí):</h4>
              <ol className="list-decimal pl-5 space-y-2">
                <li>Truy cập <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="text-cyan-400 underline">Firebase Console</a> và tạo Project mới (hoặc chọn project có sẵn).</li>
                <li>Vào mục <strong>Authentication</strong> &rarr; Bật phương thức đăng nhập <strong>Email/Password</strong>.</li>
                <li>Vào mục <strong>Firestore Database</strong> &rarr; Chọn <strong>Create Database</strong> (chọn gói Free / Spark).</li>
                <li>Sao chép Firestore Security Rules từ file <code className="bg-[#0B1120] px-1.5 py-0.5 rounded text-teal-400 border border-slate-800">firestore.rules</code> dán vào tab Rules của Firestore.</li>
                <li>Vào <strong>Project Settings</strong> &rarr; Thêm Web App để lấy các tham số <code className="bg-[#0B1120] px-1.5 py-0.5 rounded text-cyan-300 border border-slate-800">apiKey</code>, <code className="bg-[#0B1120] px-1.5 py-0.5 rounded text-cyan-300 border border-slate-800">authDomain</code>, <code className="bg-[#0B1120] px-1.5 py-0.5 rounded text-cyan-300 border border-slate-800">projectId</code>...</li>
              </ol>
            </>
          )}

          {activeGuideTab === 'VERCEL' && (
            <>
              <h4 className="font-bold text-cyan-300 text-base">Hướng Dẫn Triển Khai Lên Vercel (Miễn Phí):</h4>
              <ol className="list-decimal pl-5 space-y-2">
                <li>Đẩy mã nguồn ứng dụng lên GitHub cá nhân (Repository miễn phí).</li>
                <li>Truy cập <a href="https://vercel.com" target="_blank" rel="noreferrer" className="text-cyan-400 underline">Vercel.com</a>, đăng nhập bằng GitHub và chọn <strong>Import Repository</strong>.</li>
                <li>Tại phần <strong>Environment Variables</strong> trên Vercel, điền các biến môi trường từ file <code className="bg-[#0B1120] px-1.5 py-0.5 rounded text-teal-400 border border-slate-800">.env.example</code>:
                  <ul className="list-disc pl-5 mt-1 text-xs text-slate-400 font-mono space-y-1">
                    <li>VITE_FIREBASE_API_KEY</li>
                    <li>VITE_FIREBASE_AUTH_DOMAIN</li>
                    <li>VITE_FIREBASE_PROJECT_ID</li>
                    <li>VITE_FIREBASE_APP_ID</li>
                  </ul>
                </li>
                <li>Nhấn <strong>Deploy</strong>. Vercel sẽ tự động build và cấp tên miền SSL miễn phí (ví dụ: <code className="text-teal-400">quidanh-premium.vercel.app</code>).</li>
              </ol>
            </>
          )}

          {activeGuideTab === 'FREE_NOTE' && (
            <>
              <h4 className="font-bold text-teal-300 text-base">Ghi Chú Công Nghệ Miễn Phí (Zero Cost Mandate):</h4>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Giao diện & Logic:</strong> React + TypeScript + Tailwind CSS (Hoàn toàn miễn phí mã nguồn mở).</li>
                <li><strong>Biểu đồ:</strong> Recharts (Thư viện vẽ chart miễn phí).</li>
                <li><strong>Tài khoản & Cơ sở dữ liệu:</strong> Firebase Authentication + Firestore gói Spark Miễn phí (50,000 lượt đọc/ngày - đủ cho quy mô bán hàng vừa và lớn).</li>
                <li><strong>VietQR:</strong> Sử dụng đường dẫn hình ảnh VietQR công khai miễn phí của <code className="text-cyan-300">img.vietqr.io</code>, không dùng API ngân hàng trả phí.</li>
                <li><strong>Lưu ý:</strong> Không yêu cầu thẻ ngân hàng, không tự động thu phí hay đăng ký gói trả phí bất kỳ nào.</li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
