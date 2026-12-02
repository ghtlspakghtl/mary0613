'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useToast, useUser } from '@/components/Providers';
import { CountUp } from '@/components/ui';

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, clear } = useUser();
  const toast = useToast();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    clear();
    toast('로그아웃했습니다.');
    router.push('/');
    router.refresh();
  }

  const links = user
    ? [
        { href: '/shop', label: '상점' },
        { href: '/account', label: '내 계정' },
        ...(user.isAdmin ? [{ href: '/admin', label: '관리자' }] : []),
      ]
    : [];

  return (
    <header className="nav">
      <div className={`wrap nav-in ${links.length ? '' : 'solo'}`}>
        <Link href="/" className="logo">MARY</Link>
        {links.length > 0 ? (
          <nav className="nav-links">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`nav-link ${pathname.startsWith(l.href) ? 'active' : ''}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        ) : (
          <div style={{ flex: 1 }} />
        )}
        {!loading && (
          <div className="nav-right">
            {user ? (
              <>
                <span className="balance"><b><CountUp value={user.points} /></b> P</span>
                <button className="btn-text" onClick={logout}>로그아웃</button>
              </>
            ) : (
              <>
                <Link href="/login" className={`nav-link ${pathname === '/login' ? 'active' : ''}`}>로그인</Link>
                <Link href="/register" className="btn btn-primary btn-sm">회원가입</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
