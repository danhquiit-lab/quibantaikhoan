import React from 'react';
import {
  TrendingUp,
  DollarSign,
  Receipt,
  KeyRound,
  Clock,
  AlertTriangle,
  Plus,
  QrCode,
  ArrowUpRight,
  ShieldAlert,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { DigitalAccount, SaleTransaction, Customer } from '../types';
import { formatVND, getDaysRemaining, getAccountStatus } from '../utils/vietqr';

interface OverviewTabProps {
  accounts: DigitalAccount[];
  transactions: SaleTransaction[];
  customers: Customer[];
  onNavigateTab: (tab: any) => void;
  onOpenAddAccount: () => void;
  onOpenAddSale: () => void;
  onOpenVietQR: (amount: number, addInfo: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  accounts,
  transactions,
  customers,
  onNavigateTab,
  onOpenAddAccount,
  onOpenAddSale,
  onOpenVietQR
}) => {
  // Calculated stats
  const totalPaidRevenue = transactions.reduce((acc, t) => acc + (t.amountPaid || 0), 0);
  
  // Calculate total profit based on paid ratio
  const totalNetProfit = transactions.reduce((acc, t) => {
    if (t.sellingPrice <= 0) return acc;
    const paidRatio = Math.min(1, Math.max(0, (t.amountPaid || 0) / t.sellingPrice));
    return acc + Math.round((t.profit || 0) * paidRatio);
  }, 0);

  const totalUnpaidDebt = transactions.reduce((acc, t) => acc + (t.amountDebt || 0), 0);

  const activeAccountsCount = accounts.filter(a => getAccountStatus(a.expiryDate) === 'ACTIVE').length;
  
  const expiringAccounts = accounts.filter(a => {
    const status = getAccountStatus(a.expiryDate);
    return status === 'EXPIRING_SOON' || status === 'EXPIRED';
  });

  // Prepare chart data grouped by date
  const chartDataMap: Record<string, { date: string; revenue: number; profit: number }> = {};
  
  // Get last 7 days dates
  const datesList: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    datesList.push(dateStr);
    chartDataMap[dateStr] = { date: dateStr.slice(5), revenue: 0, profit: 0 };
  }

  transactions.forEach(t => {
    if (t.date && chartDataMap[t.date]) {
      chartDataMap[t.date].revenue += t.amountPaid || 0;
      const ratio = t.sellingPrice > 0 ? Math.min(1, (t.amountPaid || 0) / t.sellingPrice) : 0;
      chartDataMap[t.date].profit += Math.round((t.profit || 0) * ratio);
    }
  });

  const chartData = datesList.map(d => chartDataMap[d]);

  return (
    <div className="space-y-6">
      {/* Expiry Warning Banner (If any expiring) */}
      {expiringAccounts.length > 0 && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-rose-500/20 rounded-xl text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-rose-300 text-sm">
                Cảnh báo: Có {expiringAccounts.length} tài khoản sắp hoặc đã hết hạn!
              </h3>
              <p className="text-xs text-rose-400/80 mt-0.5">
                Vui lòng kiểm tra và gửi nhắc nhở tới khách hàng để gia hạn kịp thời.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('expiring')}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs rounded-xl transition shadow-md shadow-rose-950/40 flex items-center gap-1.5 shrink-0"
          >
            <span>Xem chi tiết</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Doanh thu đã thu */}
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition relative overflow-hidden group shadow-md">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl group-hover:bg-teal-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Doanh thu thực thu
            </span>
            <div className="p-2 bg-teal-500/10 rounded-xl text-teal-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-100 mt-2 font-mono relative z-10">
            {formatVND(totalPaidRevenue)}
          </p>
          <div className="flex items-center gap-1 mt-2 text-[11px] text-teal-400 font-medium relative z-10">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Chỉ tính tiền thực tế đã thu</span>
          </div>
        </div>

        {/* Lợi nhuận ròng */}
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition relative overflow-hidden group shadow-md">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Lợi nhuận ròng
            </span>
            <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-100 mt-2 font-mono relative z-10">
            {formatVND(totalNetProfit)}
          </p>
          <p className="text-[11px] text-cyan-400/80 mt-2 relative z-10">
            Lợi nhuận = Giá bán - Giá vốn
          </p>
        </div>

        {/* Tổng công nợ */}
        <div className="bg-gradient-to-br from-[#161B2A] to-[#2A1616] border border-red-900/30 rounded-2xl p-5 hover:border-red-800/50 transition relative overflow-hidden group shadow-md">
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Công nợ cần thu
            </span>
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-400 mt-2 font-mono relative z-10">
            {formatVND(totalUnpaidDebt)}
          </p>
          <button
            onClick={() => onNavigateTab('debts')}
            className="text-[11px] text-amber-400/80 hover:underline mt-2 inline-block font-medium relative z-10"
          >
            Xem danh sách nợ &rarr;
          </button>
        </div>

        {/* Số tài khoản đang chạy */}
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition relative overflow-hidden group shadow-md">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl group-hover:bg-teal-500/20 transition-all pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Tài khoản còn hạn
            </span>
            <div className="p-2 bg-teal-500/10 rounded-xl text-teal-400">
              <KeyRound className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-100 mt-2 font-mono relative z-10">
            {activeAccountsCount} / {accounts.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-2 relative z-10">
            Tổng khách hàng: {customers.length}
          </p>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Thao tác nhanh
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenAddAccount}
            className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-medium transition border border-slate-700 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-teal-400" />
            <span>Tài khoản mới</span>
          </button>
          <button
            onClick={onOpenAddSale}
            className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition shadow-[0_0_12px_rgba(20,184,166,0.3)] flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo đơn bán</span>
          </button>
          <button
            onClick={() => onOpenVietQR(100000, 'Thanh toan Qui Danh Premium')}
            className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition shadow-md shadow-cyan-950/30 flex items-center gap-1.5"
          >
            <QrCode className="w-4 h-4" />
            <span>Tạo VietQR nhanh</span>
          </button>
        </div>
      </div>

      {/* Revenue & Profit Chart Section */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-slate-100 text-base">Biểu Đồ Doanh Thu & Lợi Nhuận (7 ngày gần nhất)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Thống kê dòng tiền thực tế theo ngày bán
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('revenue')}
            className="text-xs text-teal-400 hover:underline font-medium"
          >
            Báo cáo chi tiết &rarr;
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                tickFormatter={(val) => `${val / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0b1120',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc'
                }}
                formatter={(val: any) => [formatVND(Number(val) || 0), '']}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Doanh thu"
                stroke="#14b8a6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
              <Area
                type="monotone"
                dataKey="profit"
                name="Lợi nhuận"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorProfit)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Accounts List Preview */}
      <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-100 text-base">Tài Khoản Số Gần Đây</h3>
          <button
            onClick={() => onNavigateTab('accounts')}
            className="text-xs text-teal-400 hover:underline font-medium"
          >
            Quản lý tất cả &rarr;
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-sm">
            Chưa có tài khoản nào. Nhấn "Tài khoản mới" để thêm.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {accounts.slice(0, 5).map((acc) => {
              const days = getDaysRemaining(acc.expiryDate);
              const status = getAccountStatus(acc.expiryDate);
              return (
                <div key={acc.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-200 text-sm truncate">{acc.service}</p>
                    <p className="text-xs text-slate-400 truncate">{acc.email}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-emerald-400 font-semibold">
                      {formatVND(acc.sellingPrice)}
                    </span>

                    <span
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border ${
                        status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : status === 'EXPIRING_SOON'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {days > 0 ? `Còn ${days} ngày` : 'Đã hết hạn'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
