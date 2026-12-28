import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services';
import { setUnauthorizedHandler } from '@/services/http';
import { tokenStorage } from '@/utils/storage';

const AuthContext = createContext(null);

/*
 حالة تسجيل الدخول للمستخدم
  - guest: المستخدم زائر (غير مسجل الدخول)
  - loading: جاري التحقق من حالة تسجيل الدخول (مثلاً عند تحميل الصفحة)
  - authenticated: المستخدم مسجل الدخول
  - error: حدث خطأ أثناء التحقق من حالة تسجيل الدخول
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(tokenStorage.get() ? 'loading' : 'guest');

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setStatus('guest');
  }, []);

  // لما يتم تسجيل الخروج تلقائياً عند انتهاء صلاحية التوكن (HTTP 401)
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
  }, [clearSession]);

  // التحقق من حالة تسجيل الدخول عند تحميل الصفحة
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
      //حتى لو حدث خطأ بالباك اند أثناء تسجيل الخروج، نريد مسح الجلسة على أي حال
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
