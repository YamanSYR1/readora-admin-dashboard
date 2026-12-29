import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services';
import { setUnauthorizedHandler } from '@/services/http';
import { tokenStorage } from '@/utils/storage';

const AuthContext = createContext(null);

/*
ببلش اليوزر ب null 
والستاتوس بتكون loading اذا في توكن مخزن بال localStorage
وبتكون guest اذا ما في توكن فبتاخدني لصفحة تسجيل الدخول
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(tokenStorage.get() ? 'loading' : 'guest');
//بتحذف الجلسة الحالية
  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setStatus('guest');
  }, []);

  // اذا عطا السيرفر خطأ 401 يعني انو التوكن انتهت صلاحيته او غير صالح فبتمسح الجلسة الحالية
  useEffect(() => {
    setUnauthorizedHandler(clearSession);
  }, [clearSession]);

  // لما بحدث الصفحة اذا لقا توكن محفوظ بيتحقق منو وبيجلب بيانات الادمن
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
//بتستدعي دالة تسجيل الدخول يلي بال api service وبتخزن بيانات الادمن بال context
  const login = useCallback(async (credentials) => {
    const { user: admin } = await authService.login(credentials);
    setUser(admin);
    setStatus('authenticated');
  }, []);
//بتستدعي دالة تسسجيل الخروج
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      
    }
    clearSession();
  }, [clearSession]);
//تصدير بيانات المستخدم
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
