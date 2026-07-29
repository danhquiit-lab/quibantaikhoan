import React, { useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Check,
  Edit2,
  Trash2,
  QrCode,
  KeyRound,
  Calendar,
  AlertCircle,
  Filter,
  X,
  ShieldAlert,
  User,
  ShieldCheck
} from 'lucide-react';
import { DigitalAccount, Customer } from '../types';
import { formatVND, getDaysRemaining, getAccountStatus } from '../utils/vietqr';

interface AccountsTabProps {
  accounts: DigitalAccount[];
  customers: Customer[];
  onAddAccount: (acc: Omit<DigitalAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateAccount: (id: string, acc: Partial<DigitalAccount>) => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
  onOpenVietQR: (amount: number, addInfo: string) => void;
  isAddOpenDefault?: boolean;
  onCloseAddDefault?: () => void;
}

export const AccountsTab: React.FC<AccountsTabProps> = ({
  accounts,
  customers,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  onOpenVietQR,
  isAddOpenDefault = false,
  onCloseAddDefault
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'EXPIRING_SOON' | 'EXPIRED'>('ALL');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(isAddOpenDefault);
  const [editingAccount, setEditingAccount] = useState<DigitalAccount | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    service: '',
    category: 'Giải trí',
    email: '',
    password: '',
    code2fa: '',
    costPrice: 0,
    sellingPrice: 0,
    purchaseDate: new Date().toISOString().slice(0, 10),
    expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    customerName: '',
    customerPhone: '',
    notes: ''
  });

  const resetForm = () => {
    setFormData({
      service: '',
      category: 'Giải trí',
      email: '',
      password: '',
      code2fa: '',
      costPrice: 0,
      sellingPrice: 0,
      purchaseDate: new Date().toISOString().slice(0, 10),
      expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      customerName: '',
      customerPhone: '',
      notes: ''
    });
    setEditingAccount(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (acc: DigitalAccount) => {
    setEditingAccount(acc);
    setFormData({
      service: acc.service || '',
      category: acc.category || 'Giải trí',
      email: acc.email || '',
      password: acc.password || '',
      code2fa: acc.code2fa || '',
      costPrice: acc.costPrice || 0,
      sellingPrice: acc.sellingPrice || 0,
      purchaseDate: acc.purchaseDate || new Date().toISOString().slice(0, 10),
      expiryDate: acc.expiryDate || new Date().toISOString().slice(0, 10),
      customerName: acc.customerName || '',
      customerPhone: acc.customerPhone || '',
      notes: acc.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.service || !formData.email) return;

    if (editingAccount) {
      await onUpdateAccount(editingAccount.id, formData);
    } else {
      await onAddAccount(formData);
    }
    setIsModalOpen(false);
    if (onCloseAddDefault) onCloseAddDefault();
    resetForm();
  };

  const handleDelete = async () => {
    if (deletingId) {
      await onDeleteAccount(deletingId);
      setDeletingId(null);
    }
  };

  const togglePassword = (id: string) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyAccountInfo = (acc: DigitalAccount) => {
    const text = `Dịch vụ: ${acc.service}\nTài khoản: ${acc.email}\nMật khẩu: ${acc.password}${
      acc.code2fa ? `\nMã 2FA: ${acc.code2fa}` : ''
    }\nHạn dùng: ${acc.expiryDate}\nGhi chú: ${acc.notes || 'Cảm ơn bạn đã mua hàng!'}`;
    navigator.clipboard.writeText(text);
    setCopiedId(acc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filter accounts
  const filteredAccounts = accounts.filter(acc => {
    const matchesSearch =
      acc.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      acc.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (acc.customerName && acc.customerName.toLowerCase().includes(searchTerm.toLowerCase()));

    const status = getAccountStatus(acc.expiryDate);
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Tìm theo dịch vụ, email hoặc tên khách..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#0B1120] border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1 bg-[#0B1120] border border-slate-800 p-1 rounded-xl overflow-x-auto shrink-0">
          {[
            { id: 'ALL', label: 'Tất cả' },
            { id: 'ACTIVE', label: 'Còn hạn' },
            { id: 'EXPIRING_SOON', label: 'Sắp hết hạn' },
            { id: 'EXPIRED', label: 'Đã hết hạn' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition shrink-0 ${
                statusFilter === f.id
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Add Account Button */}
        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm rounded-xl transition shadow-[0_0_12px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm tài khoản</span>
        </button>
      </div>

      {/* Accounts List / Cards Grid */}
      {filteredAccounts.length === 0 ? (
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
          Không tìm thấy tài khoản nào phù hợp.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map(acc => {
            const days = getDaysRemaining(acc.expiryDate);
            const status = getAccountStatus(acc.expiryDate);
            const isPasswordVisible = visiblePasswords[acc.id];

            return (
              <div
                key={acc.id}
                className="bg-[#161B2A] border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between gap-4 transition shadow-md"
              >
                {/* Card Top: Service & Status */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-800/80 text-[10px] font-medium text-slate-400 mb-1">
                        {acc.category || 'Dịch vụ số'}
                      </span>
                      <h3 className="font-bold text-slate-100 text-base leading-snug">{acc.service}</h3>
                    </div>

                    <span
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-full border shrink-0 ${
                        status === 'ACTIVE'
                          ? 'bg-teal-500/10 text-teal-400 border-teal-500/30'
                          : status === 'EXPIRING_SOON'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {days > 0 ? `Còn ${days} ngày` : 'Đã hết hạn'}
                    </span>
                  </div>

                  {/* Credentials Box */}
                  <div className="bg-[#0B1120] border border-slate-800/80 rounded-xl p-3 space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between text-slate-300 truncate">
                      <span className="text-slate-500 font-sans text-[11px]">TK:</span>
                      <span className="truncate select-all text-teal-300 font-medium pl-2">{acc.email}</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-500 font-sans text-[11px]">MK:</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold select-all text-cyan-300">
                          {isPasswordVisible ? acc.password : '••••••••'}
                        </span>
                        <button
                          onClick={() => togglePassword(acc.id)}
                          className="p-1 text-slate-400 hover:text-slate-200 transition"
                          title={isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        >
                          {isPasswordVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {acc.code2fa && (
                      <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-slate-800/60">
                        <span className="text-slate-500 font-sans text-[11px]">2FA:</span>
                        <span className="font-semibold select-all text-amber-300">{acc.code2fa}</span>
                      </div>
                    )}
                  </div>

                  {/* Financials & Dates */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-[#06090F]/60 p-2 rounded-lg border border-slate-800/50">
                      <p className="text-[10px] text-slate-500 uppercase">Giá vốn / Giá bán</p>
                      <p className="font-semibold text-slate-300 font-mono mt-0.5">
                        <span className="text-slate-400">{formatVND(acc.costPrice)}</span> /{' '}
                        <span className="text-teal-400">{formatVND(acc.sellingPrice)}</span>
                      </p>
                    </div>

                    <div className="bg-[#06090F]/60 p-2 rounded-lg border border-slate-800/50">
                      <p className="text-[10px] text-slate-500 uppercase">Ngày hết hạn</p>
                      <p className="font-semibold text-slate-300 font-mono mt-0.5">{acc.expiryDate}</p>
                    </div>
                  </div>

                  {/* Customer & Note */}
                  {acc.customerName && (
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-300">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>Khách: <strong className="text-teal-400">{acc.customerName}</strong></span>
                    </div>
                  )}
                  {acc.notes && (
                    <p className="mt-1 text-[11px] text-slate-400 italic truncate">
                      * {acc.notes}
                    </p>
                  )}
                </div>

                {/* Card Actions Footer */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-1.5">
                  <button
                    onClick={() => handleCopyAccountInfo(acc)}
                    className="flex-1 py-1.5 px-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition flex items-center justify-center gap-1"
                    title="Sao chép thông tin gửi cho khách"
                  >
                    {copiedId === acc.id ? (
                      <Check className="w-3.5 h-3.5 text-teal-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-cyan-400" />
                    )}
                    <span>{copiedId === acc.id ? 'Đã chép' : 'Sao chép'}</span>
                  </button>

                  <button
                    onClick={() => onOpenVietQR(acc.sellingPrice, `Thanh toan ${acc.service}`)}
                    className="p-1.5 bg-slate-800/80 hover:bg-slate-700 text-cyan-400 rounded-lg transition"
                    title="Tạo mã QR thanh toán"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleOpenEditModal(acc)}
                    className="p-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                    title="Sửa thông tin"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setDeletingId(acc.id)}
                    className="p-1.5 bg-slate-800/80 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                    title="Xóa tài khoản"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#06090F]/50">
              <h3 className="font-bold text-slate-100 text-lg">
                {editingAccount ? 'Cập Nhật Tài Khoản' : 'Thêm Tài Khoản Mới'}
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  if (onCloseAddDefault) onCloseAddDefault();
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tên dịch vụ <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Netflix Premium 4K"
                    value={formData.service}
                    onChange={e => setFormData({ ...formData, service: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Danh mục
                  </label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Giải trí">Giải trí (Netflix, Spotify, YTB...)</option>
                    <option value="AI Tool">AI Tool (ChatGPT, Claude, Midjourney...)</option>
                    <option value="Đồ họa">Đồ họa (Canva, Adobe, CapCut...)</option>
                    <option value="Học tập">Học tập (Coursera, Duolingo...)</option>
                    <option value="Khác">Danh mục khác</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email / Tên đăng nhập <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="tk@gmail.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mật khẩu
                  </label>
                  <input
                    type="text"
                    placeholder="Mật khẩu tài khoản"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Mã 2FA (Secret Key nếu có)
                </label>
                <input
                  type="text"
                  placeholder="Secret Key 2FA"
                  value={formData.code2fa}
                  onChange={e => setFormData({ ...formData, code2fa: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Giá vốn (VND)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.costPrice}
                    onChange={e => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Giá bán (VND)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.sellingPrice}
                    onChange={e => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Ngày mua
                  </label>
                  <input
                    type="date"
                    value={formData.purchaseDate}
                    onChange={e => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Ngày hết hạn
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tên khách hàng
                  </label>
                  <input
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={formData.customerName}
                    onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    SĐT khách hàng
                  </label>
                  <input
                    type="text"
                    placeholder="0901234567"
                    value={formData.customerPhone}
                    onChange={e => setFormData({ ...formData, customerPhone: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ghi chú
                </label>
                <textarea
                  rows={2}
                  placeholder="Ghi chú slot, lưu ý bảo hành..."
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    if (onCloseAddDefault) onCloseAddDefault();
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold transition shadow-[0_0_12px_rgba(20,184,166,0.3)]"
                >
                  {editingAccount ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="font-bold text-slate-100 text-lg">Xác nhận xóa tài khoản</h3>
            </div>
            <p className="text-slate-300 text-sm">
              Bạn có chắc chắn muốn xóa tài khoản này? Thao tác này không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-rose-950/40"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
