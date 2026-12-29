//النعامل مع ملف الاعدادات env
const toBool = (value) => String(value).toLowerCase() === 'true';

export const env = {
  apiUrl: import.meta.env.VITE_API_URL || '/api',
  useMock: toBool(import.meta.env.VITE_USE_MOCK),
};
