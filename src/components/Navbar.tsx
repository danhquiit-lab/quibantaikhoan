import React from 'react';
import { Menu, Plus, QrCode, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onToggleMobileMenu: () => void;
  onQuickAddAccount?: () => void;
  onQuickAddSale?: () => void;
  title: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleMobileMenu,
  onQuickAddAccount,
  onQuickAddSale,
  title,
}) => {
  const { demoMode } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold text-slate-100 tracking-wide">{title}</h2>
      </div>

      <div className="flex items-center gap-2.5">

        {onQuickAddAccount && (
          <button
            onClick={onQuickAddAccount}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-medium transition border border-slate-700"
          >
            <Plus className="w-4 h-4 text-teal-400" />
            <span className="hidden sm:inline">Thêm tài khoản</span>
          </button>
        )}

        {onQuickAddSale && (
          <button
            onClick={onQuickAddSale}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold transition shadow-[0_0_12px_rgba(20,184,166,0.3)]"
          >
            <Plus className="w-4 h-4" />
            <span>Bán hàng</span>
          </button>
        )}
      </div>
    </header>
  );
};
