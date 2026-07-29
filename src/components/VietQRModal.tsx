import React, { useState } from 'react';
import { X, Copy, Check, Download, ShieldCheck, QrCode, AlertCircle } from 'lucide-react';
import { UserSettings } from '../types';
import { getVietQRImageUrl, formatVND } from '../utils/vietqr';

interface VietQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  amount: number;
  addInfo: string;
  customerName?: string;
  serviceName?: string;
  onConfirmPayment?: () => void;
}

export const VietQRModal: React.FC<VietQRModalProps> = ({
  isOpen,
  onClose,
  settings,
  amount,
  addInfo,
  customerName,
  serviceName,
  onConfirmPayment
}) => {
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (!isOpen) return null;

  const qrUrl = getVietQRImageUrl({
    bankId: settings.bankId || 'MB',
    accountNo: settings.accountNo || '',
    accountName: settings.accountName || '',
    amount: amount || 0,
    addInfo: addInfo || 'Thanh toan tai khoan',
    template: settings.template || 'compact2'
  });

  const transferText = `Ngân hàng: ${settings.bankName || settings.bankId}\nSTK: ${settings.accountNo}\nChủ TK: ${settings.accountName}\nSố tiền: ${formatVND(amount)}\nNội dung: ${addInfo}`;

  const handleCopyText = () => {
    navigator.clipboard.writeText(transferText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = async () => {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `VietQR_${settings.bankId}_${amount}VND.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      window.open(qrUrl, '_blank');
    }
  };

  const handleConfirm = () => {
    if (onConfirmPayment) {
      setConfirming(true);
      setTimeout(() => {
        onConfirmPayment();
        setConfirming(false);
        onClose();
      }, 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-lg">
            <QrCode className="w-5 h-5" />
            <span>Mã Thanh Toán VietQR</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center gap-5">
          {!settings.accountNo ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-sm text-center">
              <AlertCircle className="w-6 h-6 mx-auto mb-2 text-amber-400" />
              Bạn chưa cài đặt thông tin Ngân hàng & Số tài khoản!
              <br />
              Vui lòng vào tab <strong>"Cài đặt hệ thống"</strong> để điền STK nhận tiền.
            </div>
          ) : (
            <>
              {/* QR Image Box */}
              <div className="p-3 bg-white rounded-2xl shadow-lg border border-slate-200">
                <img
                  src={qrUrl}
                  alt="VietQR Code"
                  className="w-64 h-auto object-contain mx-auto rounded-lg"
                  loading="lazy"
                />
              </div>

              {/* Transaction Summary */}
              <div className="w-full bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 text-sm text-slate-300 space-y-2">
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Ngân hàng:</span>
                  <span className="font-medium text-white">{settings.bankName || settings.bankId}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Số tài khoản:</span>
                  <span className="font-mono font-semibold text-cyan-400 text-base">{settings.accountNo}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Chủ tài khoản:</span>
                  <span className="font-semibold text-white uppercase">{settings.accountName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-400">Số tiền cần thanh toán:</span>
                  <span className="font-bold text-emerald-400 text-base">{formatVND(amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Nội dung chuyển khoản:</span>
                  <span className="font-mono text-cyan-300 font-medium select-all">{addInfo}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={handleCopyText}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition border border-slate-700"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Đã sao chép' : 'Sao chép văn bản'}
                </button>
                <button
                  onClick={handleDownloadQR}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition border border-slate-700"
                >
                  <Download className="w-4 h-4 text-cyan-400" />
                  Tải ảnh QR
                </button>
              </div>

              {onConfirmPayment && (
                <div className="w-full pt-2 border-t border-slate-800/80">
                  <button
                    onClick={handleConfirm}
                    disabled={confirming}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition shadow-lg shadow-emerald-900/30"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    {confirming ? 'Đang xử lý...' : 'Xác nhận đã thanh toán'}
                  </button>
                  <p className="text-xs text-slate-500 text-center mt-2">
                    *Hệ thống miễn phí không quét tự động ngân hàng. Nhấn nút này sau khi kiểm tra biến động tài khoản.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
