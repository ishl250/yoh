import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAccessToken } from '../services/api';
import type { MemberProfile, PermissionKey, SafeUser } from '../types';

interface AuthContextValue {
  user: SafeUser | null;
  profile: MemberProfile | null;
  profileCompletion: number;
  unreadNotifications: number;
  loading: boolean;
  login: (email: string, password: string) => Promise<SafeUser>;
  register: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    sectorId: string;
    educationLevel?: string;
    professionalTitle?: string;
  }) => Promise<SafeUser>;
  bootstrapAdmin: (payload: { fullName?: string; email?: string; password: string }) => Promise<SafeUser>;
  demoLogin: (role: 'MEMBER' | 'SECTOR_ADMIN' | 'DISTRICT_SUPER_ADMIN', email?: string) => Promise<SafeUser>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  hasPermission: (perm: PermissionKey) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiRequest<{
        user: SafeUser;
        profile: MemberProfile | null;
        profileCompletion: number;
        unreadNotifications: number;
      }>('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setProfileCompletion(data.profileCompletion);
      setUnreadNotifications(data.unreadNotifications);
    } catch {
      setUser(null);
      setProfile(null);
      setProfileCompletion(0);
      setUnreadNotifications(0);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<{ accessToken: string; user: SafeUser }>('/auth/refresh', {
          method: 'POST',
          skipRefresh: true,
        });
        if (active && res?.accessToken) {
          setAccessToken(res.accessToken);
          await refreshMe();
        }
      } catch {
        setAccessToken(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshMe]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiRequest<{ accessToken: string; user: SafeUser }>('/auth/login', {
        method: 'POST',
        body: { email, password },
        skipRefresh: true,
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      await refreshMe();
      return res.user;
    },
    [refreshMe]
  );

  const register = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
      sectorId: string;
      educationLevel?: string;
      professionalTitle?: string;
    }) => {
      const res = await apiRequest<{ accessToken: string; user: SafeUser }>('/auth/register', {
        method: 'POST',
        body: payload,
        skipRefresh: true,
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      await refreshMe();
      return res.user;
    },
    [refreshMe]
  );

  const bootstrapAdmin = useCallback(
    async (payload: { fullName?: string; email?: string; password: string }) => {
      const res = await apiRequest<{ accessToken: string; user: SafeUser }>('/auth/bootstrap-admin', {
        method: 'POST',
        body: payload,
        skipRefresh: true,
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      await refreshMe();
      return res.user;
    },
    [refreshMe]
  );

  const demoLogin = useCallback(
    async (role: 'MEMBER' | 'SECTOR_ADMIN' | 'DISTRICT_SUPER_ADMIN', email?: string) => {
      const res = await apiRequest<{ accessToken: string; user: SafeUser }>('/auth/demo-login', {
        method: 'POST',
        body: email ? { role, email } : { role },
        skipRefresh: true,
      });
      setAccessToken(res.accessToken);
      setUser(res.user);
      await refreshMe();
      return res.user;
    },
    [refreshMe]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', skipRefresh: true });
    } catch {
      // ignore
    }
    setAccessToken(null);
    setUser(null);
    setProfile(null);
    setProfileCompletion(0);
    setUnreadNotifications(0);
  }, []);

  const hasPermission = useCallback(
    (perm: PermissionKey) => {
      if (!user) return false;
      if (user.role === 'DISTRICT_SUPER_ADMIN') return true;
      if (user.role !== 'SECTOR_ADMIN') return false;
      return user.permissions.includes(perm);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        profileCompletion,
        unreadNotifications,
        loading,
        login,
        register,
        bootstrapAdmin,
        demoLogin,
        logout,
        refreshMe,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
