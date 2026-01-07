'use client';

import { useRouter } from 'next/navigation';
import { signOut } from '@/lib/supabase/auth';
import { Button } from '@/components/Button';

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <Button onClick={handleLogout} invert>
      Sign Out
    </Button>
  );
}
