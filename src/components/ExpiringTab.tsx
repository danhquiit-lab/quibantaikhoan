import React, { useState } from 'react';
import {
  Clock,
  AlertTriangle,
  Copy,
  Check,
  QrCode,
  ShieldAlert,
  Info,
  User,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { DigitalAccount, UserSettings } from '../types';
import { formatVND, getDaysRemaining } from '../utils/vietqr';

interface ExpiringTabProps {
  accounts: DigitalAccount[];
  settings: UserSettings;
  onOpenVietQR: (amount: number, addInfo: string, customerName?: string) => void;
}

export const ExpiringTab: React.FC<ExpiringTabProps> = ({
  accounts,
  settings,
  onOpenVietQR
}) => {
  const [filterDays, setFilterDays] = useState<1 | 3 | 7 | 0>(7); // 0 = expired, 1, 3, 7
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Group accounts by remaining days
  const expiringIn1Day = accounts.filter(a => {
    const d = getDaysRemaining(a.expiryDate);
    return d > 0 && d <= 1;
  });

  const expiringIn3Days = accounts.filter(a => {
    const d = getDaysRemaining(a.expiryDate);
    return d > 1 && d <= 3;
  });

  const expiringIn7Days = accounts.filter(a => {
    const d = getDaysRemaining(a.expiryDate);
    return d > 3 && d <= 7;
  });

  const expiredAccounts = accounts.filter(a => getDaysRemaining(a.expiryDate) <= 0);

  // Filtered view
  let activeList: DigitalAccount[] = [];
  if (filterDays === 1) activeList = expiringIn1Day;
  else if (filterDays === 3) activeList = [...expiringIn1Day, ...expiringIn3Days];
  else if (filterDays === 7) activeList = [...expiringIn1Day, ...expiringIn3Days, ...expiringIn7Days];
  else activeList = expiredAccounts;

  const handleCopyReminderMsg = (acc: DigitalAccount) => {
    const days = getDaysRemaining(acc.expiryDate);
    const timeStr = days <= 0 ? 'đã hết hạn' : `sẽ hết hạn trong ${days} ngày tới (${acc.expiryDate})`;
    const msg = `Chào ${acc.customerName || 'bạn'},\nTài khoản ${acc.service} (${acc.email}) của bạn ${timeStr}.\n\nVui lòng chuyển khoản ${formatVND(
      acc.sellingPrice
    )} để gia hạn dịch vụ không bị gián đoạn.\nSTK: ${settings.accountNo} (${settings.bankName || settings.bankId}) - ${
      settings.accountName
    }\nCảm ơn bạn!`;

    navigator.clipboard.writeText(msg);
    setCopiedId(acc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Notice Panel */}
      <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-amber-300 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-200">
            Cảnh báo hết hạn hiển thị trực tiếp trên hệ thống (Miễn phí 100%)
          </p>
          <p className="text-amber-300/80 leading-relaxed">
            Hệ thống không tự động gửi tin nhắn SMS, Zalo hay Email tự động để tránh phát sinh chi phí API.
            Bạn có thể nhấn nút <strong>"Sao chép tin nhắn nhắc"</strong> để gửi nhanh cho khách qua Zalo/FB.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setFilterDays(1)}
          className={`p-4 rounded-2xl border text-left transition ${
            filterDays === 1
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
              : 'bg-[#161B2A] border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase">Hết hạn trong 24h</span>
            <Clock className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold font-mono mt-2 text-rose-400">{expiringIn1Day.length}</p>
        </button>

        <button
          onClick={() => setFilterDays(3)}
          className={`p-4 rounded-2xl border text-left transition ${
            filterDays === 3
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
              : 'bg-[#161B2A] border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase">Hết hạn trong 3 ngày</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold font-mono mt-2 text-amber-400">
            {expiringIn1Day.length + expiringIn3Days.length}
          </p>
        </button>

        <button
          onClick={() => setFilterDays(7)}
          className={`p-4 rounded-2xl border text-left transition ${
            filterDays === 7
              ? 'bg-teal-500/20 border-teal-500/50 text-teal-300'
              : 'bg-[#161B2A] border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase">Hết hạn trong 7 ngày</span>
            <Clock className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-2xl font-bold font-mono mt-2 text-teal-400">
            {expiringIn1Day.length + expiringIn3Days.length + expiringIn7Days.length}
          </p>
        </button>

        <button
          onClick={() => setFilterDays(0)}
          className={`p-4 rounded-2xl border text-left transition ${
            filterDays === 0
              ? 'bg-slate-800 border-slate-700 text-slate-100'
              : 'bg-[#161B2A] border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase">Đã hết hạn</span>
            <ShieldAlert className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-bold font-mono mt-2 text-slate-300">{expiredAccounts.length}</p>
        </button>
      </div>

      {/* Accounts List */}
      {activeList.length === 0 ? (
        <div className="bg-[#161B2A] border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
          Không có tài khoản nào trong mốc cảnh báo này.
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map(acc => {
            const days = getDaysRemaining(acc.expiryDate);
            return (
              <div
                key={acc.id}
                className="bg-[#161B2A] border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-100 text-base">{acc.service}</h3>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                        days <= 0
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : days <= 1
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {days <= 0 ? 'Đã hết hạn' : `Còn ${days} ngày`}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 font-mono">
                    Email: <span className="text-slate-200">{acc.email}</span> | Ngày hết hạn:{' '}
                    <span className="text-cyan-400">{acc.expiryDate}</span>
                  </p>

                  {acc.customerName && (
                    <p className="text-xs text-slate-300 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      Khách hàng: <strong className="text-teal-400">{acc.customerName}</strong>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <button
                    onClick={() => handleCopyReminderMsg(acc)}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition border border-slate-700 flex items-center justify-center gap-1.5"
                  >
                    {copiedId === acc.id ? (
                      <Check className="w-4 h-4 text-teal-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-cyan-400" />
                    )}
                    <span>{copiedId === acc.id ? 'Đã sao chép' : 'Sao chép tin nhắc'}</span>
                  </button>

                  <button
                    onClick={() =>
                      onOpenVietQR(
                        acc.sellingPrice,
                        `Gia han ${acc.service} - ${acc.customerName}`,
                        acc.customerName
                      )
                    }
                    className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition shadow-[0_0_12px_rgba(20,184,166,0.3)] flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>VietQR Gia hạn</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
