'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';

export function RoleBadge() {
  const router = useRouter();
  const [user, setUser] = React.useState<{
    name?: string | null;
    email?: string;
    role?: string;
  } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (!data.user) {
          router.replace('/login');
          return;
        }
        if (data.user.role !== 'admin' && data.user.role !== 'superadmin') {
          router.replace('/');
          return;
        }
        setUser(data.user);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!user?.role) return null;

  return (
    <div className="mb-2 flex items-center justify-end gap-2">
      {(user.name || user.email) && (
        <span className="text-sm text-gray-600">{user.name || user.email}</span>
      )}
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#102F41] px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
        <Shield className="h-3.5 w-3.5" />
        {user.role}
      </span>
    </div>
  );
}
