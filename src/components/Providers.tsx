'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const PROTECTED = ['/shop', '/account', '/admin'];

export type User = {
  username: string;
  discordId: string | null;
  points: number;
  isAdmin?: boolean;
};

type UserCtx = {
  user: User | null;
  loading: boolean;
  error: boolean;
  refresh: () => Promise<User | null>;
  clear: () => void;
};

type ToastKind = 'ok' | 'err';
type ToastItem = { id: number; text: string; kind: ToastKind; leaving?: boolean };

const UserContext = createContext<UserCtx | null>(null);
const ToastContext = createContext<(text: string, kind?: ToastKind) => void>(() => {});

export function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/me', { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setUser(data.user);
      setError(false);
      return data.user as User | null;
    } catch {
      setError(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // 세션이 끊긴 채로 보호 페이지에 있으면 로그인으로 보낸다 (스켈레톤에 갇히지 않게)
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (loading || error || user) return;
    if (PROTECTED.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, error, user, pathname, router]);

  const clear = useCallback(() => setUser(null), []);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const toast = useCallback((text: string, kind: ToastKind = 'ok') => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-2), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x))), 3200);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3450);
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, error, refresh, clear }}>
      <ToastContext.Provider value={toast}>
        {children}
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.kind === 'err' ? 'err' : ''} ${t.leaving ? 'leaving' : ''}`}>
              {t.text}
            </div>
          ))}
        </div>
      </ToastContext.Provider>
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used inside <Providers>');
  return ctx;
}

export function useToast() {
  return useContext(ToastContext);
}
