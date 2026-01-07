import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a Supabase client for browser-side authentication
 * Uses cookies for session management
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string) {
  const supabase = createClient();
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
}

/**
 * Sign out the current user
 */
export async function signOut() {
  const supabase = createClient();
  return await supabase.auth.signOut();
}

/**
 * Get the current authenticated user
 */
export async function getUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Update user password (used after recovery flow)
 */
export async function updatePassword(newPassword: string) {
  const supabase = createClient();
  return await supabase.auth.updateUser({
    password: newPassword,
  });
}
