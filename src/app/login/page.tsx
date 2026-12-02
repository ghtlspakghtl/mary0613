'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast, useUser } from '@/components/Providers';
import { d, postJson, safeNext } from '@/components/ui';

function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const { refresh } = useUser();
  const toast = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errKey, setErrKey] = useState(0);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username || !password || busy) return;
    setBusy(true);
    setError('');
    const { ok, data } = await postJson('/api/auth/login', { username, password, loginMethod: 'web_form' });
    if (!ok) {
      setBusy(false);
      setError(data.error || '로그인에 실패했습니다.');
      setErrKey((k) => k + 1);
      return;
    }
    await refresh();
    toast('로그인했습니다.');
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="auth">
      <form className="auth-box" onSubmit={onSubmit} noValidate>
        <p className="eyebrow reveal">Sign in</p>
        <h1 className="h1 reveal" style={d(1)}>로그인</h1>
        <p className="lead reveal" style={d(2)}>메리서버 상점 계정으로 로그인하세요.</p>

        <div className="auth-fields reveal" style={d(3)}>
          <div className="field">
            <label className="label" htmlFor="username">아이디</label>
            <input id="username" className="input" autoComplete="username" autoFocus
              value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="password">비밀번호</label>
            <input id="password" type="password" className="input" autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p key={errKey} className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={!username || !password || busy}>
            {busy ? <span className="spin" /> : <>로그인 <span className="arrow">→</span></>}
          </button>
        </div>

        <p className="auth-alt reveal" style={d(4)}>
          계정이 없나요? <Link href={`/register${next !== '/shop' ? `?next=${encodeURIComponent(next)}` : ''}`}>회원가입</Link>
        </p>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
