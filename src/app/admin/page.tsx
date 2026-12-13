'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type PurchaseRow = {
  id: string;
  username: string;
  discordId?: string | null;
  itemName: string;
  price: number;
  createdAt?: number;
};

type AlertRow = {
  id: string;
  username: string;
  attempts: number;
  ip: string;
  loginMethod: string;
  createdAtMs?: number;
};

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchases, setPurchases] = useState<PurchaseRow[]>([]);
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [guide, setGuide] = useState('');
  const [guideMsg, setGuideMsg] = useState('');
  const [resetUser, setResetUser] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [userQuery, setUserQuery] = useState('');
  const [userResults, setUserResults] = useState<Array<{ id: string; username?: string; signupOrder?: number; discordId?: string | null; createdAt?: number }>>([]);

  useEffect(() => {
    async function loadAdminData() {
      setLoading(true);
      setError('');
      const res = await fetch('/api/admin/purchases');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '접근 불가');
        setLoading(false);
        return;
      }
      setPurchases(data.purchases || []);
      setAlerts(data.alerts || []);
      const guideRes = await fetch('/api/guide', { cache: 'no-store' });
      const guideData = await guideRes.json();
      setGuide(guideData.content || '');
      setLoading(false);
    }
    loadAdminData();
  }, []);

  if (loading) {
    return <main style={{ padding: 40 }}>관리자 데이터 불러오는 중...</main>;
  }

  if (error) {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 20px' }}>
        <h2>관리자 페이지</h2>
        <p style={{ color: '#f87171' }}>{error}</p>
        <Link href="/" style={{ color: '#93c5fd' }}>메인 상점으로 돌아가기</Link>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h1 style={{ margin: 0 }}>관리자 대시보드</h1>
        <Link
          href="/"
          style={{
            padding: '8px 14px',
            borderRadius: 8,
            border: '1px solid #374151',
            color: '#fff',
            textDecoration: 'none',
            fontSize: 14,
          }}
        >
          상점으로 돌아가기
        </Link>
      </div>
      <p style={{ color: '#9ca3af' }}>누가 어떤 상품을 구매했는지 & 비밀번호 5회 실패 보안 로그</p>
      <h2 style={{ marginTop: 32 }}>관리자 비밀번호 변경</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><input value={resetUser} onChange={e => setResetUser(e.target.value)} placeholder="사용자 아이디" style={{ padding: 10, background: '#111318', color: '#fff', border: '1px solid #374151', borderRadius: 7 }} /><input type="password" value={resetPassword} onChange={e => setResetPassword(e.target.value)} placeholder="새 비밀번호 (6자 이상)" style={{ padding: 10, background: '#111318', color: '#fff', border: '1px solid #374151', borderRadius: 7 }} /><button onClick={async () => { const res = await fetch('/api/admin/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: resetUser, newPassword: resetPassword }) }); const data = await res.json(); setResetMsg(res.ok ? '비밀번호를 변경했습니다.' : data.error || '변경 실패'); }} style={{ padding: '9px 14px', border: 0, borderRadius: 7, background: '#b42318', color: '#fff' }}>변경</button></div>{resetMsg && <p style={{ color: '#9ca3af' }}>{resetMsg}</p>}

      <h2 style={{ marginTop: 32 }}>이용 안내 관리</h2>
      <textarea value={guide} onChange={e => setGuide(e.target.value)} rows={8} style={{ width: '100%', boxSizing: 'border-box', padding: 14, background: '#111318', color: '#fff', border: '1px solid #374151', borderRadius: 8 }} placeholder="이용 안내 내용을 입력하세요." />
      <div style={{ marginTop: 10 }}><button onClick={async () => { setGuideMsg('저장 중...'); const res = await fetch('/api/admin/guide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', cache: 'no-store', body: JSON.stringify({ content: guide }) }); const data = await res.json().catch(() => ({})); if (res.ok) { setGuide(data.content || guide); setGuideMsg('이용 안내가 저장되었습니다.'); } else setGuideMsg(data.error || `저장 실패 (${res.status})`); }} style={{ padding: '9px 14px', border: 0, borderRadius: 7, background: '#2563eb', color: '#fff', cursor: 'pointer' }}>안내 저장</button>{guideMsg && <span style={{ marginLeft: 12, color: '#9ca3af' }}>{guideMsg}</span>}</div>

      <h2 style={{ marginTop: 32 }}>가입 순번 조회</h2>
      <div style={{ display: 'flex', gap: 8 }}><input value={userQuery} onChange={e => setUserQuery(e.target.value)} placeholder="아이디 또는 가입 순번" style={{ padding: 10, background: '#111318', color: '#fff', border: '1px solid #374151', borderRadius: 7 }} /><button onClick={async () => { const res = await fetch(`/api/admin/users?q=${encodeURIComponent(userQuery)}`); const data = await res.json(); setUserResults(data.users || []); }} style={{ padding: '9px 14px', border: 0, borderRadius: 7, background: '#2563eb', color: '#fff' }}>조회</button></div>
      {userResults.map((u) => <div key={u.id} style={{ marginTop: 10, padding: 12, background: '#161b26', borderRadius: 8 }}><strong>{u.username || u.id}</strong> · 가입 순번 {u.signupOrder ?? '기존 계정'} · 디스코드 {u.discordId || '미연동'}</div>)}

      <h2 style={{ marginTop: 28 }}>구매 내역 ({purchases.length})</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {purchases.length === 0 && (
          <div style={{ background: '#161b26', padding: 16, borderRadius: 10, color: '#9ca3af' }}>
            아직 구매 내역이 없습니다.
          </div>
        )}
        {purchases.map((p) => (
          <div
            key={p.id}
            style={{
              background: '#161b26',
              padding: 16,
              borderRadius: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <strong>{p.username}</strong>{' '}
              <span style={{ color: '#9ca3af', fontSize: 13 }}>
                ({p.discordId || '디코 미연동'})
              </span>
              <div style={{ marginTop: 4 }}>{p.itemName}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <strong>{p.price}P</strong>
              <div style={{ color: '#9ca3af', fontSize: 12 }}>
                {p.createdAt ? new Date(p.createdAt).toLocaleString('ko-KR') : ''}
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 32 }}>비밀번호 5회 실패 기록 ({alerts.length})</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {alerts.length === 0 && (
          <div style={{ background: '#161b26', padding: 16, borderRadius: 10, color: '#9ca3af' }}>
            아직 5회 실패 보안 기록이 없습니다.
          </div>
        )}
        {alerts.map((a) => (
          <div
            key={a.id}
            style={{
              background: '#1f1620',
              border: '1px solid #4c1d24',
              padding: 16,
              borderRadius: 10,
            }}
          >
            <div>
              <strong>{a.username}</strong> — {a.attempts}회 실패 | 방식: <code>{a.loginMethod}</code>
            </div>
            <div style={{ color: '#fca5a5', fontSize: 13, marginTop: 4 }}>
              IP: <strong>{a.ip}</strong> |{' '}
              {a.createdAtMs ? new Date(a.createdAtMs).toLocaleString('ko-KR') : ''}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
