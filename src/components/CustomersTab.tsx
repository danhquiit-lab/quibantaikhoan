import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  Mail,
  ExternalLink,
  Edit2,
  Trash2,
  Receipt,
  KeyRound,
  X,
  User,
  ShieldAlert,
  ChevronRight,
  MessageCircle
} from 'lucide-react';
import { Customer, DigitalAccount, SaleTransaction } from '../types';
import { formatVND, getDaysRemaining, getAccountStatus } from '../utils/vietqr';

interface CustomersTabProps {
  customers: Customer[];
  accounts: DigitalAccount[];
  transactions: SaleTransaction[];
  onAddCustomer: (c: Omit<Customer, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateCustomer: (id: string, c: Partial<Customer>) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
}

export const CustomersTab: React.FC<CustomersTabProps> = ({
  customers,
  accounts,
  transactions,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<Customer | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    socialLink: '',
    notes: ''
  });

  const resetForm = () => {
    setFormData({ name: '', phone: '', email: '', socialLink: '', notes: '' });
    setEditingCustomer(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name || '',
      phone: c.phone || '',
      email: c.email || '',
      socialLink: c.socialLink || '',
      notes: c.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingCustomer) {
      await onUpdateCustomer(editingCustomer.id, formData);
    } else {
      await onAddCustomer(formData);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = async () => {
    if (deletingId) {
      await onDeleteCustomer(deletingId);
      setDeletingId(null);
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.phone && c.phone.includes(searchTerm)) ||
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Search and Add Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên khách, SĐT hoặc email..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#0B1120] border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition"
          />
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm rounded-xl transition shadow-[0_0_12px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm khách hàng</span>
        </button>
      </div>

      {/* Customer Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
          Chưa có khách hàng nào trong danh sách.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map(c => {
            // Find accounts linked to customer
            const customerAccounts = accounts.filter(
              a => a.customerName && a.customerName.toLowerCase() === c.name.toLowerCase()
            );

            // Calculate debt for this customer
            const customerTxs = transactions.filter(
              t => t.customerName && t.customerName.toLowerCase() === c.name.toLowerCase()
            );
            const totalDebt = customerTxs.reduce((sum, t) => sum + (t.amountDebt || 0), 0);

            return (
              <div
                key={c.id}
                className="bg-[#161B2A] border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between gap-4 transition shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-center font-bold text-teal-400 text-base shrink-0">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-100 text-base">{c.name}</h3>
                        <p className="text-xs text-slate-400">{c.phone || 'Chưa có SĐT'}</p>
                      </div>
                    </div>

                    {totalDebt > 0 && (
                      <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                        Nợ: {formatVND(totalDebt)}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    {c.email && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span className="truncate">{c.email}</span>
                      </div>
                    )}

                    {c.socialLink && (
                      <div className="flex items-center gap-2 text-slate-400">
                        <MessageCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span className="truncate">{c.socialLink}</span>
                      </div>
                    )}
                  </div>

                  {/* Summary Box */}
                  <div className="mt-3 p-3 bg-[#0B1120] border border-slate-800/80 rounded-xl space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Dịch vụ đã mua:</span>
                      <span className="font-semibold text-teal-400 font-mono">
                        {customerAccounts.length} tài khoản
                      </span>
                    </div>

                    {customerAccounts.length > 0 && (
                      <div className="pt-1.5 border-t border-slate-800/80 space-y-1">
                        {customerAccounts.slice(0, 2).map(acc => (
                          <div key={acc.id} className="flex justify-between text-[11px]">
                            <span className="text-slate-300 truncate">{acc.service}</span>
                            <span className="text-slate-500 font-mono">{acc.expiryDate}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedCustomerDetail(c)}
                    className="flex-1 py-1.5 px-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition flex items-center justify-center gap-1"
                  >
                    <span>Xem lịch sử</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleOpenEdit(c)}
                    className="p-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                    title="Sửa khách hàng"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setDeletingId(c.id)}
                    className="p-1.5 bg-slate-800/80 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                    title="Xóa khách hàng"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#06090F]/50">
              <h3 className="font-bold text-slate-100 text-lg">
                {editingCustomer ? 'Sửa Thông Tin Khách Hàng' : 'Thêm Khách Hàng Mới'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Họ và tên <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="text"
                    placeholder="0901234567"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="khach@gmail.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Liên hệ Zalo / Facebook
                </label>
                <input
                  type="text"
                  placeholder="Zalo: 0901234567 hoặc link Facebook"
                  value={formData.socialLink}
                  onChange={e => setFormData({ ...formData, socialLink: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ghi chú
                </label>
                <textarea
                  rows={2}
                  placeholder="Ghi chú thêm về thói quen mua sắm..."
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold transition shadow-[0_0_12px_rgba(20,184,166,0.3)]"
                >
                  {editingCustomer ? 'Lưu thay đổi' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer History Detail Modal */}
      {selectedCustomerDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#06090F]/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 font-bold flex items-center justify-center">
                  {selectedCustomerDetail.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">{selectedCustomerDetail.name}</h3>
                  <p className="text-xs text-slate-400">{selectedCustomerDetail.phone || 'Chưa có SĐT'}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomerDetail(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Active Accounts */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-teal-400" />
                  <span>Dịch vụ đang sở hữu</span>
                </h4>

                {accounts.filter(
                  a => a.customerName && a.customerName.toLowerCase() === selectedCustomerDetail.name.toLowerCase()
                ).length === 0 ? (
                  <p className="text-xs text-slate-500 italic">Chưa có tài khoản nào được gán cho khách này.</p>
                ) : (
                  <div className="space-y-2">
                    {accounts
                      .filter(
                        a =>
                          a.customerName &&
                          a.customerName.toLowerCase() === selectedCustomerDetail.name.toLowerCase()
                      )
                      .map(acc => {
                        const days = getDaysRemaining(acc.expiryDate);
                        return (
                          <div
                            key={acc.id}
                            className="p-3 bg-[#06090F] border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-slate-200">{acc.service}</p>
                              <p className="text-slate-400 font-mono">{acc.email}</p>
                            </div>
                            <div className="text-right">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  days > 0 ? 'bg-teal-500/10 text-teal-400' : 'bg-rose-500/10 text-rose-400'
                                }`}
                              >
                                {days > 0 ? `Còn ${days} ngày` : 'Hết hạn'}
                              </span>
                              <p className="text-[10px] text-slate-500 mt-0.5">{acc.expiryDate}</p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Transaction History */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-cyan-400" />
                  <span>Lịch sử giao dịch & công nợ</span>
                </h4>

                {transactions.filter(
                  t => t.customerName && t.customerName.toLowerCase() === selectedCustomerDetail.name.toLowerCase()
                ).length === 0 ? (
                  <p className="text-xs text-slate-500 italic">Chưa có lịch sử giao dịch.</p>
                ) : (
                  <div className="space-y-2">
                    {transactions
                      .filter(
                        t =>
                          t.customerName &&
                          t.customerName.toLowerCase() === selectedCustomerDetail.name.toLowerCase()
                      )
                      .map(t => (
                        <div
                          key={t.id}
                          className="p-3 bg-[#06090F] border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-semibold text-slate-200">{t.accountService}</p>
                            <p className="text-slate-400 font-mono">{t.date}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-200 font-mono">{formatVND(t.sellingPrice)}</p>
                            <p className="text-[10px] text-slate-400">
                              Đã trả: <strong className="text-teal-400">{formatVND(t.amountPaid)}</strong> | Còn nợ:{' '}
                              <strong className="text-amber-400">{formatVND(t.amountDebt)}</strong>
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <ShieldAlert className="w-6 h-6" />
              <h3 className="font-bold text-slate-100 text-lg">Xác nhận xóa khách hàng</h3>
            </div>
            <p className="text-slate-300 text-sm">
              Bạn có chắc chắn muốn xóa thông tin khách hàng này khỏi danh sách?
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
