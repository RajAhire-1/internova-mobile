import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { useRouter, useSegments } from 'expo-router';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'company';
  profileCompleted: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'register' || segments[0] === undefined || segments[0] === 'index';

    if (!user && !inAuthGroup) {
      router.replace('/');
    } else if (user && (segments[0] === 'login' || segments[0] === 'register' || segments[0] === undefined || segments[0] === 'index')) {
      // Navigate based on role
      if (user.role === 'company') {
        router.replace('/companyDashboard');
      } else {
        router.replace('/internships');
      }
    }
  }, [user, segments, loading]);

  const checkAuth = async () => {
    try {
      const { token } = await authService.checkAuth();
      if (token) {
        // Verify token with backend
        const userData = await authService.verifyToken();
        setUser(userData);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      await authService.logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await authService.login(email, password);
    setUser(response.user);
  };

  const register = async (data: any) => {
    const response = await authService.register(data);
    setUser(response.user);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    router.replace('/');
  };

  const refreshUser = async () => {
    try {
      const userData = await authService.verifyToken();
      setUser(userData);
    } catch (error) {
      console.error('Refresh user failed:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
