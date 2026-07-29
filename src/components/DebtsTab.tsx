import React, { useState } from 'react';
import {
  Receipt,
  Search,
  CheckCircle2,
  QrCode,
  AlertCircle,
  Filter,
  DollarSign,
  User,
  Check,
  X,
  CreditCard
} from 'lucide-react';
import { SaleTransaction } from '../types';
import { formatVND } from '../utils/vietqr';

interface DebtsTabProps {
  transactions: SaleTransaction[];
  onConfirmPayment: (txId: string, amountPaid: number) => Promise<void>;
  onOpenVietQR: (amount: number, addInfo: string, customerName?: string) => void;
}

export const DebtsTab: React.FC<DebtsTabProps> = ({
  transactions,
  onConfirmPayment,
  onOpenVietQR
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'DEBT_ONLY' | 'ALL' | 'PAID_ONLY'>('DEBT_ONLY');

  // Modal for confirming custom payment amount
  const [selectedTx, setSelectedTx] = useState<SaleTransaction | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);

  const handleOpenPayModal = (tx: SaleTransaction) => {
    setSelectedTx(tx);
    setPayAmount(tx.sellingPrice); // Default to full amount
  };

  const handleConfirmPay = async () => {
    if (selectedTx) {
      await onConfirmPayment(selectedTx.id, payAmount);
      setSelectedTx(null);
    }
  };

  // Filtered list
  const filteredTxs = transactions.filter(t => {
    const matchesSearch =
      (t.customerName && t.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.accountService && t.accountService.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.accountEmail && t.accountEmail.toLowerCase().includes(searchTerm.toLowerCase()));

    if (filter === 'DEBT_ONLY') return matchesSearch && (t.amountDebt || 0) > 0;
    if (filter === 'PAID_ONLY') return matchesSearch && (t.amountDebt || 0) <= 0;
    return matchesSearch;
  });

  const totalRemainingDebt = transactions.reduce((acc, t) => acc + (t.amountDebt || 0), 0);
  const debtorCount = transactions.filter(t => (t.amountDebt || 0) > 0).length;

  return (
    <div className="space-y-6">
      {/* Stat Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Tổng công nợ chưa thu
          </span>
          <p className="text-2xl font-bold text-amber-400 mt-2 font-mono">
            {formatVND(totalRemainingDebt)}
          </p>
          <p className="text-xs text-amber-400/80 mt-1">Cần thu từ {debtorCount} khoản đơn hàng</p>
        </div>

        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Số khách hàng còn nợ
          </span>
          <p className="text-2xl font-bold text-slate-100 mt-2 font-mono">
            {debtorCount} đơn
          </p>
          <p className="text-xs text-slate-400 mt-1">Nhấn "Xác nhận thu tiền" sau khi nhận tiền</p>
        </div>

        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              VietQR Thu Nợ
            </span>
            <p className="text-xs text-slate-300 mt-1">
              Tạo nhanh QR chuyển khoản theo số nợ từng khách
            </p>
          </div>
          <div className="p-3 bg-cyan-500/10 rounded-2xl text-cyan-400 shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên khách, dịch vụ hoặc email..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#0B1120] border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition"
          />
        </div>

        <div className="flex items-center gap-1 bg-[#0B1120] border border-slate-800 p-1 rounded-xl overflow-x-auto shrink-0">
          <button
            onClick={() => setFilter('DEBT_ONLY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'DEBT_ONLY' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Còn nợ ({debtorCount})
          </button>
          <button
            onClick={() => setFilter('PAID_ONLY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'PAID_ONLY' ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Đã thu đủ
          </button>
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'ALL' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Tất cả
          </button>
        </div>
      </div>

      {/* Debts Table */}
      {filteredTxs.length === 0 ? (
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
          Không có khoản công nợ nào phù hợp.
        </div>
      ) : (
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-[#0B1120] border-b border-slate-800 text-xs font-semibold uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Khách hàng / Dịch vụ</th>
                  <th className="px-5 py-3.5">Ngày bán</th>
                  <th className="px-5 py-3.5">Giá bán</th>
                  <th className="px-5 py-3.5">Đã thanh toán</th>
                  <th className="px-5 py-3.5">Còn nợ</th>
                  <th className="px-5 py-3.5 text-right">Thao tác thu tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredTxs.map(t => {
                  const isDebt = (t.amountDebt || 0) > 0;
                  return (
                    <tr key={t.id} className="hover:bg-slate-800/30 transition">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-100">{t.customerName || 'Khách lẻ'}</p>
                        <p className="text-xs text-slate-400">{t.accountService} ({t.accountEmail})</p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-400">{t.date}</td>
                      <td className="px-5 py-4 font-mono font-semibold text-slate-200">
                        {formatVND(t.sellingPrice)}
                      </td>
                      <td className="px-5 py-4 font-mono font-semibold text-teal-400">
                        {formatVND(t.amountPaid)}
                      </td>
                      <td className="px-5 py-4 font-mono font-bold">
                        {isDebt ? (
                          <span className="text-amber-400">{formatVND(t.amountDebt)}</span>
                        ) : (
                          <span className="text-slate-500 text-xs font-normal">0 ₫ (Đã thu đủ)</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isDebt && (
                            <button
                              onClick={() =>
                                onOpenVietQR(
                                  t.amountDebt,
                                  `Thu no TK ${t.accountService} - ${t.customerName}`,
                                  t.customerName
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-medium transition flex items-center gap-1"
                              title="Tạo VietQR thu nợ"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">VietQR</span>
                            </button>
                          )}

                          {isDebt ? (
                            <button
                              onClick={() => handleOpenPayModal(t)}
                              className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition shadow-[0_0_10px_rgba(20,184,166,0.25)] flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Xác nhận thu tiền</span>
                            </button>
                          ) : (
                            <span className="text-xs text-teal-400 font-medium inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Đã hoàn tất
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pay Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0B1120] border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-lg">Xác Nhận Thu Tiền</h3>
              <button onClick={() => setSelectedTx(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-300">
              <div className="p-3 bg-[#06090F] border border-slate-800 rounded-xl space-y-1 text-xs">
                <p>Khách hàng: <strong className="text-white">{selectedTx.customerName}</strong></p>
                <p>Dịch vụ: <strong className="text-teal-400">{selectedTx.accountService}</strong></p>
                <p>Tổng giá bán: <strong className="text-slate-100 font-mono">{formatVND(selectedTx.sellingPrice)}</strong></p>
                <p>Đã trả trước đó: <strong className="text-teal-400 font-mono">{formatVND(selectedTx.amountPaid)}</strong></p>
                <p>Còn thiếu: <strong className="text-amber-400 font-mono">{formatVND(selectedTx.amountDebt)}</strong></p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nhập số tiền khách thực tế vừa trả (VND)
                </label>
                <input
                  type="number"
                  min={0}
                  max={selectedTx.sellingPrice}
                  value={payAmount}
                  onChange={e => setPayAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#06090F] border border-slate-800 rounded-xl text-base font-bold font-mono text-teal-400 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPayAmount(selectedTx.sellingPrice)}
                  className="text-xs text-cyan-400 hover:underline font-medium"
                >
                  Chọn thu đủ ({formatVND(selectedTx.sellingPrice)})
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setSelectedTx(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-700 transition"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmPay}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold rounded-xl transition shadow-[0_0_12px_rgba(20,184,166,0.3)]"
              >
                Cập nhật thu tiền
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
