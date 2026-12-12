import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Language } from '../types/index.ts';
import { requestOtpApi, verifyOtpApi, getMeApi, updateProfileApi } from '../api/services.ts';
import { useLanguage } from './LanguageContext.tsx';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  requestOtp: (phone: string) => Promise<{ success: boolean; data?: { devOtpNotice?: string } }>;
  verifyOtp: (phone: string, otp: string, lang?: Language, name?: string) => Promise<{ success: boolean; isNewUser?: boolean }>;
  updateProfile: (data: { fullName?: string; preferredLanguage?: Language; email?: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setLanguage, language } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('gramsetu_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Restore authenticated session on initial load
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('gramsetu_token');
      if (!savedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await getMeApi();
        if (response.success && response.data) {
          setUser(response.data);
          if (response.data.preferredLanguage) {
            setLanguage(response.data.preferredLanguage);
          }
        } else {
          logout();
        }
      } catch (err) {
        console.warn('Session restoration failed:', err);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, [setLanguage]);

  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);

  const requestOtp = async (phone: string) => {
    return await requestOtpApi(phone);
  };

  const verifyOtp = async (phone: string, otp: string, lang?: Language, name?: string) => {
    const activeLang = lang || language;
    const res = await verifyOtpApi(phone, otp, activeLang, name);
    if (res.success && res.data?.token) {
      setToken(res.data.token);
      localStorage.setItem('gramsetu_token', res.data.token);
      setUser(res.data.user);
      if (res.data.user.preferredLanguage) {
        setLanguage(res.data.user.preferredLanguage);
      }
      setIsLoginModalOpen(false);
      return { success: true, isNewUser: res.data.isNewUser };
    }
    return { success: false };
  };

  const updateProfile = async (data: { fullName?: string; preferredLanguage?: Language; email?: string }) => {
    const res = await updateProfileApi(data);
    if (res.success && user) {
      setUser({
        ...user,
        fullName: data.fullName || user.fullName,
        preferredLanguage: data.preferredLanguage || user.preferredLanguage,
        email: data.email || user.email,
      });
      if (data.preferredLanguage) {
        setLanguage(data.preferredLanguage);
      }
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('gramsetu_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal,
        requestOtp,
        verifyOtp,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
