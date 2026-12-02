'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast, useUser } from '@/components/Providers';
import { d, postJson, safeNext } from '@/components/ui';

const USERNAME_RE = /^[a-z0-9_]{3,20}$/i;

function RegisterForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'), '/account');
  const { refresh } = useUser();
  const toast = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errKey, setErrKey] = useState(0);

  const badId = username.length > 0 && !USERNAME_RE.test(username);
  const badPw = password.length > 0 && password.length < 6;
  const mismatch = password2.length > 0 && password !== password2;
  const canSubmit = !!username && !!password && !badId && !badPw && password === password2 && !busy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError('');
    const { ok, data } = await postJson('/api/auth/register', { username, password });
    if (!ok) {
      setBusy(false);
      setError(data.error || '가입에 실패했습니다.');
      setErrKey((k) => k + 1);
      return;
    }
    await refresh();
    toast('가입을 환영합니다. 디스코드 계정을 연동해주세요.');
    router.replace(next);
    router.refresh();
  }

  return (
    <div className="auth">
      <form className="auth-box" onSubmit={onSubmit} noValidate>
        <p className="eyebrow reveal">Create account</p>
        <h1 className="h1 reveal" style={d(1)}>회원가입</h1>
        <p className="lead reveal" style={d(2)}>가입 후 디스코드 계정을 연동하면 바로 구매할 수 있어요.</p>

        <div className="auth-fields reveal" style={d(3)}>
          <div className="field">
            <label className="label" htmlFor="username">아이디</label>
            <input id="username" className={`input ${badId ? 'bad' : ''}`} autoComplete="username" autoFocus
              value={username} onChange={(e) => setUsername(e.target.value)} />
            <span className={`help ${badId ? 'bad' : ''}`}>영문, 숫자, 밑줄(_) 3~20자</span>
          </div>
          <div className="field">
            <label className="label" htmlFor="password">비밀번호</label>
            <input id="password" type="password" className={`input ${badPw ? 'bad' : ''}`} autoComplete="new-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <span className={`help ${badPw ? 'bad' : ''}`}>6자 이상</span>
          </div>
          <div className="field">
            <label className="label" htmlFor="password2">비밀번호 확인</label>
            <input id="password2" type="password" className={`input ${mismatch ? 'bad' : ''}`} autoComplete="new-password"
              value={password2} onChange={(e) => setPassword2(e.target.value)} />
            {mismatch && <span className="help bad">비밀번호가 일치하지 않습니다.</span>}
          </div>
          {error && <p key={errKey} className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={!canSubmit}>
            {busy ? <span className="spin" /> : <>계정 만들기 <span className="arrow">→</span></>}
          </button>
        </div>

        <p className="auth-alt reveal" style={d(4)}>
          이미 계정이 있나요? <Link href="/login">로그인</Link>
        </p>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
