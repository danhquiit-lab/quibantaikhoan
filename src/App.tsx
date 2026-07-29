import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar, TabType } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { OverviewTab } from './components/OverviewTab';
import { AccountsTab } from './components/AccountsTab';
import { CustomersTab } from './components/CustomersTab';
import { DebtsTab } from './components/DebtsTab';
import { RevenueTab } from './components/RevenueTab';
import { ExpiringTab } from './components/ExpiringTab';
import { SettingsTab } from './components/SettingsTab';
import { VietQRModal } from './components/VietQRModal';

import { DigitalAccount, Customer, SaleTransaction, UserSettings } from './types';
import {
  fetchAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
  seedSampleAccounts,
  clearAllAccounts
} from './services/accountService';
import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  seedSampleCustomers
} from './services/customerService';
import {
  fetchTransactions,
  createTransaction,
  markTransactionPaid,
  deleteTransaction,
  SAMPLE_TRANSACTIONS_DATA
} from './services/transactionService';
import { fetchUserSettings, saveUserSettings, DEFAULT_USER_SETTINGS } from './services/settingsService';
import { getDaysRemaining, getAccountStatus } from './utils/vietqr';
import { Loader2 } from 'lucide-react';

function DashboardContent() {
  const { activeUserId, loading } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core Data States
  const [accounts, setAccounts] = useState<DigitalAccount[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<SaleTransaction[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    userId: activeUserId,
    ...DEFAULT_USER_SETTINGS
  });

  const [dataLoading, setDataLoading] = useState(true);

  // Quick Modal States
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [isAddSaleOpen, setIsAddSaleOpen] = useState(false);

  // VietQR Modal State
  const [vietQRState, setVietQRState] = useState<{
    isOpen: boolean;
    amount: number;
    addInfo: string;
    customerName?: string;
    onConfirmPayment?: () => void;
  }>({
    isOpen: false,
    amount: 0,
    addInfo: ''
  });

  // Load Data on User Change
  const loadAllData = async () => {
    if (!activeUserId) return;
    setDataLoading(true);
    try {
      const [accs, custs, txs, stgs] = await Promise.all([
        fetchAccounts(activeUserId),
        fetchCustomers(activeUserId),
        fetchTransactions(activeUserId),
        fetchUserSettings(activeUserId)
      ]);
      setAccounts(accs);
      setCustomers(custs);
      setTransactions(txs);
      setSettings(stgs);
    } catch (e) {
      console.error('Error loading data:', e);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [activeUserId]);

  // Handler functions
  const handleAddAccount = async (data: Omit<DigitalAccount, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    const newAcc = await createAccount(activeUserId, data);
    setAccounts(prev => [newAcc, ...prev]);
  };

  const handleUpdateAccount = async (id: string, data: Partial<DigitalAccount>) => {
    await updateAccount(activeUserId, id, data);
    setAccounts(prev => prev.map(a => (a.id === id ? { ...a, ...data } : a)));
  };

  const handleDeleteAccount = async (id: string) => {
    await deleteAccount(activeUserId, id);
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleAddCustomer = async (data: Omit<Customer, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    const newCust = await createCustomer(activeUserId, data);
    setCustomers(prev => [newCust, ...prev]);
  };

  const handleUpdateCustomer = async (id: string, data: Partial<Customer>) => {
    await updateCustomer(activeUserId, id, data);
    setCustomers(prev => prev.map(c => (c.id === id ? { ...c, ...data } : c)));
  };

  const handleDeleteCustomer = async (id: string) => {
    await deleteCustomer(activeUserId, id);
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  const handleAddTransaction = async (
    data: Omit<SaleTransaction, 'id' | 'userId' | 'createdAt' | 'profit' | 'amountDebt'>
  ) => {
    const newTx = await createTransaction(activeUserId, data);
    setTransactions(prev => [newTx, ...prev]);
  };

  const handleConfirmPayment = async (txId: string, amountPaid: number) => {
    await markTransactionPaid(activeUserId, txId, amountPaid);
    setTransactions(prev =>
      prev.map(t => {
        if (t.id === txId) {
          const totalSelling = t.sellingPrice;
          const debt = Math.max(0, totalSelling - amountPaid);
          const status = amountPaid >= totalSelling ? 'PAID' : amountPaid > 0 ? 'PARTIAL' : 'UNPAID';
          return { ...t, amountPaid, amountDebt: debt, paymentStatus: status };
        }
        return t;
      })
    );
  };

  const handleDeleteTransaction = async (id: string) => {
    await deleteTransaction(activeUserId, id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveSettings = async (newStg: Omit<UserSettings, 'userId'>) => {
    const saved = await saveUserSettings(activeUserId, newStg);
    setSettings(saved);
  };

  const handleSeedSampleData = async () => {
    await seedSampleAccounts(activeUserId);
    await seedSampleCustomers(activeUserId);
    await loadAllData();
  };

  const handleClearSampleData = async () => {
    await clearAllAccounts(activeUserId);
    setAccounts([]);
    setTransactions([]);
  };

  const handleRestoreFromJSON = async (data: { accounts: any[]; customers: any[]; transactions: any[] }) => {
    for (const acc of data.accounts || []) {
      await createAccount(activeUserId, acc);
    }
    for (const cust of data.customers || []) {
      await createCustomer(activeUserId, cust);
    }
    for (const tx of data.transactions || []) {
      await createTransaction(activeUserId, tx);
    }
    await loadAllData();
  };

  const handleOpenVietQR = (amount: number, addInfo: string, customerName?: string, txId?: string) => {
    setVietQRState({
      isOpen: true,
      amount,
      addInfo,
      customerName,
      onConfirmPayment: txId
        ? async () => {
            await handleConfirmPayment(txId, amount);
          }
        : undefined
    });
  };

  // Badge counts
  const expiringCount = accounts.filter(a => {
    const status = getAccountStatus(a.expiryDate);
    return status === 'EXPIRING_SOON' || status === 'EXPIRED';
  }).length;

  const unpaidCount = transactions.filter(t => (t.amountDebt || 0) > 0).length;

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen bg-[#06090F] text-slate-100 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-10 h-10 text-teal-400 animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-300">Đang tải Qui Danh Premium...</p>
      </div>
    );
  }

  const getTitle = () => {
    switch (activeTab) {
      case 'overview':
        return 'Tổng quan hệ thống';
      case 'accounts':
        return 'Quản lý tài khoản số';
      case 'customers':
        return 'Danh sách khách hàng';
      case 'debts':
        return 'Theo dõi công nợ';
      case 'revenue':
        return 'Doanh thu & Lợi nhuận';
      case 'expiring':
        return 'Cảnh báo sắp hết hạn';
      case 'settings':
        return 'Cài đặt hệ thống';
      default:
        return 'Qui Danh Premium';
    }
  };

  return (
    <div className="min-h-screen bg-[#06090F] text-slate-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        expiringCount={expiringCount}
        unpaidCount={unpaidCount}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header */}
        <Navbar
          title={getTitle()}
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          onQuickAddAccount={() => {
            setActiveTab('accounts');
            setIsAddAccountOpen(true);
          }}
          onQuickAddSale={() => {
            setActiveTab('revenue');
            setIsAddSaleOpen(true);
          }}
        />

        {/* View Tabs Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
          {activeTab === 'overview' && (
            <OverviewTab
              accounts={accounts}
              transactions={transactions}
              customers={customers}
              onNavigateTab={setActiveTab}
              onOpenAddAccount={() => {
                setActiveTab('accounts');
                setIsAddAccountOpen(true);
              }}
              onOpenAddSale={() => {
                setActiveTab('revenue');
                setIsAddSaleOpen(true);
              }}
              onOpenVietQR={handleOpenVietQR}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsTab
              accounts={accounts}
              customers={customers}
              onAddAccount={handleAddAccount}
              onUpdateAccount={handleUpdateAccount}
              onDeleteAccount={handleDeleteAccount}
              onOpenVietQR={handleOpenVietQR}
              isAddOpenDefault={isAddAccountOpen}
              onCloseAddDefault={() => setIsAddAccountOpen(false)}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersTab
              customers={customers}
              accounts={accounts}
              transactions={transactions}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onDeleteCustomer={handleDeleteCustomer}
            />
          )}

          {activeTab === 'debts' && (
            <DebtsTab
              transactions={transactions}
              onConfirmPayment={handleConfirmPayment}
              onOpenVietQR={handleOpenVietQR}
            />
          )}

          {activeTab === 'revenue' && (
            <RevenueTab
              transactions={transactions}
              accounts={accounts}
              customers={customers}
              onAddTransaction={handleAddTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              isAddOpenDefault={isAddSaleOpen}
              onCloseAddDefault={() => setIsAddSaleOpen(false)}
            />
          )}

          {activeTab === 'expiring' && (
            <ExpiringTab
              accounts={accounts}
              settings={settings}
              onOpenVietQR={handleOpenVietQR}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              settings={settings}
              onSaveSettings={handleSaveSettings}
              accounts={accounts}
              customers={customers}
              transactions={transactions}
              onSeedSampleData={handleSeedSampleData}
              onClearSampleData={handleClearSampleData}
              onRestoreFromJSON={handleRestoreFromJSON}
            />
          )}
        </main>
      </div>

      {/* VietQR Global Modal */}
      <VietQRModal
        isOpen={vietQRState.isOpen}
        onClose={() => setVietQRState(prev => ({ ...prev, isOpen: false }))}
        settings={settings}
        amount={vietQRState.amount}
        addInfo={vietQRState.addInfo}
        customerName={vietQRState.customerName}
        onConfirmPayment={vietQRState.onConfirmPayment}
      />
    </div>
  );
}

function MainApp() {
  return <DashboardContent />;
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
