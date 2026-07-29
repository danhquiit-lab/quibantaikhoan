import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  Plus,
  Calendar,
  Filter,
  Trash2,
  X,
  PieChart as PieIcon,
  BarChart2,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { SaleTransaction, DigitalAccount, Customer, PaymentStatus } from '../types';
import { formatVND } from '../utils/vietqr';

interface RevenueTabProps {
  transactions: SaleTransaction[];
  accounts: DigitalAccount[];
  customers: Customer[];
  onAddTransaction: (
    tx: Omit<SaleTransaction, 'id' | 'userId' | 'createdAt' | 'profit' | 'amountDebt'>
  ) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  isAddOpenDefault?: boolean;
  onCloseAddDefault?: () => void;
}

export const RevenueTab: React.FC<RevenueTabProps> = ({
  transactions,
  accounts,
  customers,
  onAddTransaction,
  onDeleteTransaction,
  isAddOpenDefault = false,
  onCloseAddDefault
}) => {
  const [timePeriod, setTimePeriod] = useState<'DAY' | 'MONTH' | 'YEAR'>('MONTH');
  const [isModalOpen, setIsModalOpen] = useState(isAddOpenDefault);

  // Form for manual transaction entry
  const [formData, setFormData] = useState({
    accountId: '',
    accountService: '',
    accountEmail: '',
    customerId: '',
    customerName: '',
    costPrice: 0,
    sellingPrice: 0,
    amountPaid: 0,
    paymentStatus: 'PAID' as PaymentStatus,
    date: new Date().toISOString().slice(0, 10),
    notes: ''
  });

  const handleSelectAccount = (accId: string) => {
    const target = accounts.find(a => a.id === accId);
    if (target) {
      setFormData(prev => ({
        ...prev,
        accountId: target.id,
        accountService: target.service,
        accountEmail: target.email,
        costPrice: target.costPrice,
        sellingPrice: target.sellingPrice,
        amountPaid: target.sellingPrice, // default paid full
        customerName: target.customerName || prev.customerName
      }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.accountService || formData.sellingPrice <= 0) return;

    await onAddTransaction({
      accountId: formData.accountId || undefined,
      accountService: formData.accountService,
      accountEmail: formData.accountEmail,
      customerId: formData.customerId || undefined,
      customerName: formData.customerName || 'Khách lẻ',
      costPrice: formData.costPrice,
      sellingPrice: formData.sellingPrice,
      amountPaid: formData.amountPaid,
      paymentStatus: formData.amountPaid >= formData.sellingPrice ? 'PAID' : formData.amountPaid > 0 ? 'PARTIAL' : 'UNPAID',
      date: formData.date,
      notes: formData.notes
    });

    setIsModalOpen(false);
    if (onCloseAddDefault) onCloseAddDefault();
    setFormData({
      accountId: '',
      accountService: '',
      accountEmail: '',
      customerId: '',
      customerName: '',
      costPrice: 0,
      sellingPrice: 0,
      amountPaid: 0,
      paymentStatus: 'PAID',
      date: new Date().toISOString().slice(0, 10),
      notes: ''
    });
  };

  // Stats
  const totalSalesVolume = transactions.reduce((sum, t) => sum + (t.sellingPrice || 0), 0);
  const totalRealizedRevenue = transactions.reduce((sum, t) => sum + (t.amountPaid || 0), 0);
  const totalCost = transactions.reduce((sum, t) => sum + (t.costPrice || 0), 0);
  const totalNetProfit = transactions.reduce((sum, t) => {
    const ratio = t.sellingPrice > 0 ? Math.min(1, (t.amountPaid || 0) / t.sellingPrice) : 0;
    return sum + Math.round((t.profit || 0) * ratio);
  }, 0);

  // Group chart data by date or month
  const chartDataMap: Record<string, { label: string; revenue: number; profit: number; cost: number }> = {};
  
  transactions.forEach(t => {
    let key = t.date;
    if (timePeriod === 'MONTH') {
      key = t.date.slice(0, 7); // YYYY-MM
    } else if (timePeriod === 'YEAR') {
      key = t.date.slice(0, 4); // YYYY
    }

    if (!chartDataMap[key]) {
      chartDataMap[key] = { label: key, revenue: 0, profit: 0, cost: 0 };
    }

    const paid = t.amountPaid || 0;
    chartDataMap[key].revenue += paid;
    chartDataMap[key].cost += t.costPrice || 0;
    const ratio = t.sellingPrice > 0 ? Math.min(1, paid / t.sellingPrice) : 0;
    chartDataMap[key].profit += Math.round((t.profit || 0) * ratio);
  });

  const chartData = Object.values(chartDataMap).sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Doanh thu đã thu tiền
          </span>
          <p className="text-2xl font-bold text-teal-400 mt-2 font-mono">
            {formatVND(totalRealizedRevenue)}
          </p>
          <p className="text-[11px] text-teal-400/80 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Chỉ tính sau khi đã xác nhận thu
          </p>
        </div>

        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Lợi nhuận ròng thực tế
          </span>
          <p className="text-2xl font-bold text-cyan-400 mt-2 font-mono">
            {formatVND(totalNetProfit)}
          </p>
          <p className="text-[11px] text-cyan-400/80 mt-1">Lợi nhuận = Giá bán - Giá vốn</p>
        </div>

        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Tổng giá vốn nhập
          </span>
          <p className="text-2xl font-bold text-slate-300 mt-2 font-mono">
            {formatVND(totalCost)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Chi phí mua các tài khoản</p>
        </div>

        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Tổng đơn đã bán
          </span>
          <p className="text-2xl font-bold text-slate-100 mt-2 font-mono">
            {transactions.length} đơn
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Giao dịch ghi nhận thủ công</p>
        </div>
      </div>

      {/* Action Header & Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[#0B1120] border border-slate-800 p-1 rounded-xl shrink-0">
          {[
            { id: 'DAY', label: 'Theo ngày' },
            { id: 'MONTH', label: 'Theo tháng' },
            { id: 'YEAR', label: 'Theo năm' }
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setTimePeriod(p.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                timePeriod === p.id ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm rounded-xl transition shadow-[0_0_12px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ghi nhận đơn bán hàng</span>
        </button>
      </div>

      {/* Chart */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-100 text-base mb-4">
          Biểu Đồ Doanh Thu vs Lợi Nhuận ({timePeriod === 'DAY' ? 'Theo ngày' : timePeriod === 'MONTH' ? 'Theo tháng' : 'Theo năm'})
        </h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `${v / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0B1120',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc'
                }}
                formatter={(val: any) => [formatVND(Number(val) || 0), '']}
              />
              <Legend wrapperStyle={{ paddingTop: '10px' }} />
              <Bar dataKey="revenue" name="Doanh thu thực thu" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="profit" name="Lợi nhuận ròng" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 font-bold text-slate-100 text-sm bg-[#0B1120]/60">
          Nhật ký giao dịch bán hàng ({transactions.length})
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Ngày</th>
                <th className="px-5 py-3.5">Dịch vụ / Email</th>
                <th className="px-5 py-3.5">Khách hàng</th>
                <th className="px-5 py-3.5">Giá vốn</th>
                <th className="px-5 py-3.5">Giá bán</th>
                <th className="px-5 py-3.5">Lợi nhuận</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {transactions.map(t => (
                <tr key={t.id} className="hover:bg-slate-800/30 transition">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-400">{t.date}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-200">{t.accountService}</p>
                    <p className="text-xs text-slate-400 font-mono">{t.accountEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-300">{t.customerName}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-400">{formatVND(t.costPrice)}</td>
                  <td className="px-5 py-3.5 font-mono font-semibold text-slate-200">
                    {formatVND(t.sellingPrice)}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-cyan-400">
                    +{formatVND(t.profit)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                        t.paymentStatus === 'PAID'
                          ? 'bg-teal-500/10 text-teal-400 border-teal-500/30'
                          : t.paymentStatus === 'PARTIAL'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {t.paymentStatus === 'PAID'
                        ? 'Đã trả'
                        : t.paymentStatus === 'PARTIAL'
                        ? 'Trả 1 phần'
                        : 'Còn nợ'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => onDeleteTransaction(t.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 transition"
                      title="Xóa đơn hàng"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#06090F]/50">
              <h3 className="font-bold text-slate-100 text-lg">Ghi Nhận Đơn Bán Hàng</h3>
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
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Chọn nhanh từ kho tài khoản (nếu có)
                </label>
                <select
                  onChange={e => handleSelectAccount(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                >
                  <option value="">-- Chọn tài khoản từ danh sách --</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.service} - {a.email} ({formatVND(a.sellingPrice)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tên dịch vụ <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Netflix Premium"
                    value={formData.accountService}
                    onChange={e => setFormData({ ...formData, accountService: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email tài khoản
                  </label>
                  <input
                    type="text"
                    placeholder="email@domain.com"
                    value={formData.accountEmail}
                    onChange={e => setFormData({ ...formData, accountEmail: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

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
                    Giá bán (VND) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formData.sellingPrice}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        sellingPrice: Number(e.target.value),
                        amountPaid: Number(e.target.value) // auto match paid full
                      })
                    }
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Số tiền khách đã trả (VND)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.amountPaid}
                    onChange={e => setFormData({ ...formData, amountPaid: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-teal-400 font-bold font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Ngày bán
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#06090F] border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Calculated preview */}
              <div className="p-3 bg-[#06090F] border border-slate-800 rounded-xl text-xs space-y-1 font-mono">
                <p className="text-slate-400">
                  Lợi nhuận dự tính: <strong className="text-cyan-400">{formatVND(formData.sellingPrice - formData.costPrice)}</strong>
                </p>
                <p className="text-slate-400">
                  Công nợ còn lại: <strong className="text-amber-400">{formatVND(Math.max(0, formData.sellingPrice - formData.amountPaid))}</strong>
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    if (onCloseAddDefault) onCloseAddDefault();
                  }}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-sm font-medium transition hover:bg-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold transition shadow-[0_0_12px_rgba(20,184,166,0.3)]"
                >
                  Ghi nhận đơn
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
