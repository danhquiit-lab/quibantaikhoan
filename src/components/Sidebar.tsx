import React from 'react';
import {
  LayoutDashboard,
  KeyRound,
  Users,
  Receipt,
  TrendingUp,
  Clock,
  Settings,
  ShieldAlert,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type TabType =
  | 'overview'
  | 'accounts'
  | 'customers'
  | 'debts'
  | 'revenue'
  | 'expiring'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  expiringCount?: number;
  unpaidCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  expiringCount = 0,
  unpaidCount = 0,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const { user, demoMode, logout } = useAuth();

  const menuItems = [
    {
      id: 'overview' as TabType,
      label: 'Tổng quan',
      icon: LayoutDashboard,
    },
    {
      id: 'accounts' as TabType,
      label: 'Tài khoản',
      icon: KeyRound,
    },
    {
      id: 'customers' as TabType,
      label: 'Khách hàng',
      icon: Users,
    },
    {
      id: 'debts' as TabType,
      label: 'Theo dõi nợ',
      icon: Receipt,
      badge: unpaidCount > 0 ? unpaidCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
    {
      id: 'revenue' as TabType,
      label: 'Doanh thu',
      icon: TrendingUp,
    },
    {
      id: 'expiring' as TabType,
      label: 'Sắp hết hạn',
      icon: Clock,
      badge: expiringCount > 0 ? expiringCount : undefined,
      badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    },
    {
      id: 'settings' as TabType,
      label: 'Cài đặt hệ thống',
      icon: Settings,
    },
  ];

  const handleSelect = (id: TabType) => {
    setActiveTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-[#0B1120] border-r border-slate-800 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center shadow-[0_0_15px_rgba(20,184,166,0.4)] text-white font-bold text-xl">
              Q
            </div>
            <div>
              <h1 className="font-bold text-slate-100 text-sm leading-tight tracking-wide">
                Qui Danh <span className="text-teal-400">Premium</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">Account Manager</p>
            </div>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition group ${
                  isActive
                    ? 'bg-teal-500/10 text-teal-400 border-l-4 border-teal-500 rounded-r-xl shadow-md shadow-teal-950/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition ${
                      isActive ? 'text-teal-400 scale-110' : 'text-slate-400 group-hover:text-slate-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Info & Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#06090F]/80">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">
                Quản lý hệ thống
              </p>
              <p className="text-[10px] text-teal-400 font-mono">Trạng thái: Hoạt động (Ready)</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
