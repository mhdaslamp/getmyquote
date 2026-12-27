'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/organisms';
import { AuthTemplate } from '@/components/templates';
import {
  clearStoredAuthSession,
  fetchCurrentUser,
  getStoredAuthToken,
} from '@/lib/api';

/**
 * Page: Login view composed from AuthTemplate and LoginForm organism.
 */
export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    const token = getStoredAuthToken();
    if (!token) {
      return;
    }

    let cancelled = false;
    void fetchCurrentUser(token)
      .then(() => {
        if (!cancelled) {
          router.replace('/dashboard');
        }
      })
      .catch(() => {
        clearStoredAuthSession();
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <AuthTemplate
      title="GetMyQuote"
      subtitle="UAE B2B service requests & verified quotations."
    >
      <LoginForm onSuccess={() => router.push('/dashboard')} />
    </AuthTemplate>
  );
}
