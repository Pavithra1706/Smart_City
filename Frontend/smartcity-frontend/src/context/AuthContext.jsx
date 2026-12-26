import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { storage } from '../utils/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(() => storage.getSession());

  // data = { token, user } exactly as returned by POST /auth/user/signin
  const login = useCallback((data) => {
    const next = { token: data.token, user: data.user };
    storage.setSession(next);
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    storage.clear();
    setSession(null);
    queryClient.clear(); // never leak one user's cached data to the next
  }, [queryClient]);

  const updateUser = useCallback((patch) => {
    setSession((current) => {
      if (!current) return current;
      const next = { ...current, user: { ...current.user, ...patch } };
      storage.setSession(next);
      return next;
    });
  }, []);

  // Fired by the axios interceptor when the server rejects the token.
  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.error('Your session has expired. Please sign in again.');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  const value = useMemo(
    () => ({
      user: session ? session.user : null,
      token: session ? session.token : null,
      role: session && session.user ? session.user.role : null,
      isAuthenticated: Boolean(session && session.token),
      login,
      logout,
      updateUser,
    }),
    [session, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
