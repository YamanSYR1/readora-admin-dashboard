import { useEffect } from 'react';
import { APP_NAME } from '@/constants/app';
//بغير عنوان الصفحة حسب العنوان الممرر أو بعيد العنوان الافتراضي للتطبيق
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : `${APP_NAME} Admin`;
  }, [title]);
}
