'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth';

export const useRequireAuth = () => {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const verifyAuth = async () => {
      try {
        const response = await authService.me();
        if (cancelled) return;

        if (!response.success || !response.user) {
          await authService.logout().catch(() => undefined);
          if (cancelled) return;
          router.replace('/admin/login');
          return;
        }

        setIsReady(true);
      } catch {
        if (cancelled) return;
        await authService.logout().catch(() => undefined);
        if (cancelled) return;
        router.replace('/admin/login');
      }
    };

    verifyAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return isReady;
};
