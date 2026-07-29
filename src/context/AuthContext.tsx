import React, { createContext, useContext, useState } from 'react';
import { User } from 'firebase/auth';
import { UserSettings } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  demoMode: boolean;
  demoUserId: string;
  activeUserId: string;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (newPass: string) => Promise<void>;
  enableDemoMode: () => void;
  disableDemoMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MAIN_USER_ID = 'demo_user_qui_danh_123';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user] = useState<User | null>(null);
  const [loading] = useState(false);
  const [demoMode] = useState(true);

  const login = async () => {};
  const register = async () => {};
  const logout = async () => {};
  const changePassword = async () => {};
  const enableDemoMode = () => {};
  const disableDemoMode = () => {};

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        demoMode: true,
        demoUserId: MAIN_USER_ID,
        activeUserId: MAIN_USER_ID,
        login,
        register,
        logout,
        changePassword,
        enableDemoMode,
        disableDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

