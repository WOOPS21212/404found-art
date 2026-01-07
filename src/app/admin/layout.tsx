import { ReactNode } from 'react';
import Link from 'next/link';
import { LogoutButton } from '@/components/LogoutButton';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      {/* Admin Navigation Bar */}
      <nav className="bg-neutral-950 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo / Title */}
            <div className="flex items-center gap-8">
              <Link
                href="/admin/projects"
                className="text-xl font-bold text-white"
              >
                Admin Dashboard
              </Link>

              {/* Navigation Links */}
              <div className="hidden md:flex items-center gap-6">
                <Link
                  href="/admin"
                  className="text-sm text-neutral-400 hover:text-white transition"
                >
                  Upload Project
                </Link>
                <Link
                  href="/admin/projects"
                  className="text-sm text-neutral-400 hover:text-white transition"
                >
                  Projects
                </Link>
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
              <Link
                href="/"
                target="_blank"
                className="text-sm text-neutral-400 hover:text-white transition"
              >
                View Public Site →
              </Link>

              <LogoutButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {children}
      </main>
    </div>
  );
}
