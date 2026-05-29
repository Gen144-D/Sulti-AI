import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true, error: null });

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        api.setToken(token);
        const user = await api.getMe();
        setState({ user, loading: false, error: null });
      } else {
        setState({ user: null, loading: false, error: null });
      }
    } catch {
      await AsyncStorage.removeItem('auth_token');
      setState({ user: null, loading: false, error: null });
    }
  }

  async function login(username: string, password: string) {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await api.login(username, password);
      setState({ user: data.user, loading: false, error: null });
    } catch (err: any) {
      setState(prev => ({
        ...prev, loading: false,
        error: err.response?.data?.detail || 'Login failed',
      }));
      throw err;
    }
  }

  async function register(username: string, password: string, email?: string) {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await api.register(username, password, email);
      setState({ user: data.user, loading: false, error: null });
    } catch (err: any) {
      setState(prev => ({
        ...prev, loading: false,
        error: err.response?.data?.detail || 'Registration failed',
      }));
      throw err;
    }
  }

  async function logout() {
    api.clearToken();
    setState({ user: null, loading: false, error: null });
  }

  async function refreshUser() {
    try {
      const user = await api.getMe();
      setState(prev => ({ ...prev, user }));
    } catch {}
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
