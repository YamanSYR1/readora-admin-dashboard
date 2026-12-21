import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services';
import { setUnauthorizedHandler } from '@/services/http';
import { tokenStorage } from '@/utils/storage';

const AuthContext = createContext(null);

// status: 'loading' (checking saved token) | 'authenticated' | 'guest'
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(tokenStorage.get() ? 'loading' : 'guest');

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setStatus('guest');
  }, []);

  // When any request answers 401 the session is over -> back to the login page.
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
  }, [clearSession]);

  // On first load: if a token is saved, load the admin it belongs to.
  useEffect(() => {
    if (!tokenStorage.get()) return undefined;
    let cancelled = false;

    authService
      .me()
      .then((admin) => {
        if (cancelled) return;
        setUser(admin);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!cancelled) clearSession();
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const { user: admin } = await authService.login(credentials);
    setUser(admin);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* even if the server call fails we still sign out locally */
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, status, login, logout, setUser }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
