const TOKEN_KEY = 'readora_admin_token';

// بحفظ التوكن باللوكال ستورج وبيعمل get و set و clear
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  //حفظه لما بسجل دخول
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {

    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {

    }
  },
};
