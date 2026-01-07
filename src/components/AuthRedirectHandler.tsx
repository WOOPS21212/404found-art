'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AuthRedirectHandler() {
  const router = useRouter();

  useEffect(() => {
    // Check if the URL hash contains a recovery token
    const hash = window.location.hash;
    if (hash && hash.includes('type=recovery')) {
      // Redirect to reset password page with the hash
      router.push('/reset-password' + hash);
    }
  }, [router]);

  return null;
}
