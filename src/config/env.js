const toBool = (value) => String(value).toLowerCase() === 'true';

export const env = {
  apiUrl: import.meta.env.VITE_API_URL || '/api',
  mediaUrl: import.meta.env.VITE_MEDIA_URL || '/storage',
  useMock: toBool(import.meta.env.VITE_USE_MOCK),
};
