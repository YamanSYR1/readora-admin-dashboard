import { useEffect } from 'react';
import { APP_NAME } from '@/constants/app';
//بغير الاسم يلي بيظهر بالتبويب حسب الصفحة واذا ما لقى برجعه عالاسم الافتراضي
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : `${APP_NAME} Admin`;
  }, [title]);
}
