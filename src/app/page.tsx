'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type UserInfo = {
  username: string;
  discordId: string | null;
  points: number;
};

const SHOP_ITEMS = [
  { id: 'gifticon', name: '5,000원 이하 기프티콘', price: 10000, desc: '원하는 기프티콘을 신청할 수 있어요.' },
  { id: 'nickname_change', name: '서버장 닉네임 변경권 · 1일', price: 15000, desc: '메리섭 전용 닉네임 변경권' },
  { id: 'soundboard', name: '원하는 사운드보드 1개', price: 5000, desc: '원하는 사운드보드를 신청할 수 있어요.' },
  { id: 'basic_role', name: '원하는 칭호 기본 역할 1개', price: 10000, desc: '원하는 칭호 기본 역할을 신청할 수 있어요.' },
  { id: 'vip_role', name: 'VIP 역할', price: 100000, desc: '메리섭 VIP 역할' },
];

export default function HomePage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [discordId, setDiscordId] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');

  async function fetchMe() {
    setLoading(true);
    const res = await fetch('/api/me');
    const data = await res.json();
    setUser(data.user);
    setLoading(false);
  }

  useEffect(() => {
    fetchMe();
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, loginMethod: 'web_form' }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || '오류 발생');
      return;
    }
    setUsername('');
    setPassword('');
    await fetchMe();
  }

  async function handleLink(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/link-discord', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ discordId, code }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || '연동 실패');
      return;
    }
    setMsg('디스코드 계정 연동 완료!');
    setDiscordId('');
    setCode('');
    await fetchMe();
  }

  async function handleBuy(itemId: string) {
    setMsg('');
    const res = await fetch('/api/shop/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || '구매 실패');
      return;
    }
    setMsg(`${data.itemName} 구매 완료! 남은 포인트: ${data.points}P`);
    await fetchMe();
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setMsg('');
  }

  if (loading) {
    return <main style={{ padding: 40 }}>불러오는 중...</main>;
  }

  const isAdmin = user?.username?.toLowerCase() === 'choda10094zi';

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '56px 20px' }}>
      <header style={{ marginBottom: 32 }}>
        <div style={{ color: '#6b7280', fontSize: 13, letterSpacing: 1 }}>MARY SERVER</div>
        <h1 style={{ margin: '8px 0', fontSize: 30 }}>포인트 상점</h1>
        <p style={{ color: '#6b7280', margin: 0 }}>포인트로 원하는 상품을 만나보세요.</p>
      </header>

      {msg && (
          <div style={{ padding: 12, background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, marginBottom: 20 }}>
          {msg}
        </div>
      )}

      {!user ? (
        <form onSubmit={handleAuth} style={panelStyle}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button type="button" onClick={() => setMode('login')} style={btnStyle(mode === 'login')}>
              로그인
            </button>
            <button type="button" onClick={() => setMode('register')} style={btnStyle(mode === 'register')}>
              회원가입
            </button>
          </div>
          <input
            placeholder="아이디 (영문/숫자/_ 3~20자)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
          <button type="submit" style={primaryBtnStyle}>
            {mode === 'login' ? '로그인' : '계정 만들기'}
          </button>
        </form>
      ) : (
        <div>
          <div
            style={{
              background: '#fff',
              padding: 20,
              borderRadius: 14,
              border: '1px solid #e5e7eb',
              marginBottom: 24,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div><strong>{user.username}</strong> 님</div>
              <div style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>
                연동된 디코 ID: {user.discordId || '미연동'} | 보유 포인트: <strong>{user.points}P</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {isAdmin && (
                <Link
                  href="/admin"
                  style={{ ...primaryBtnStyle, textDecoration: 'none', background: '#059669' }}
                >
                  관리자 페이지
                </Link>
              )}
              <button onClick={handleLogout} style={btnStyle(false)}>
                로그아웃
              </button>
            </div>
          </div>

          {!user.discordId && (
            <form onSubmit={handleLink} style={{ ...panelStyle, marginBottom: 24 }}>
              <h3 style={{ marginTop: 0 }}>디스코드 계정 연동</h3>
              <input
                placeholder="디스코드 UUID (숫자 ID)"
                value={discordId}
                onChange={(e) => setDiscordId(e.target.value)}
                style={inputStyle}
              />
              <input
                placeholder="봇에서 발급받은 일회용 인증 코드"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                style={inputStyle}
              />
              <button type="submit" style={primaryBtnStyle}>연동하기</button>
            </form>
          )}

          <h2 style={{ fontSize: 20, marginBottom: 14 }}>상품 목록</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {SHOP_ITEMS.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#fff',
                  padding: 18,
                  borderRadius: 14,
                  border: '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                  <div style={{ color: '#6b7280', fontSize: 14, marginTop: 5 }}>{item.desc}</div>
                </div>
                <button onClick={() => handleBuy(item.id)} style={primaryBtnStyle}>
                  {item.price.toLocaleString('ko-KR')}P <span style={{ fontWeight: 500 }}>구매</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '10px 12px',
  marginBottom: 12,
  borderRadius: 8,
  border: '1px solid #d1d5db',
  background: '#fff',
  color: '#111827',
  boxSizing: 'border-box',
};

const primaryBtnStyle: React.CSSProperties = {
  padding: '10px 16px',
  borderRadius: 8,
  border: 'none',
  background: '#2563eb',
  color: '#fff',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const btnStyle = (active: boolean): React.CSSProperties => ({
  padding: '8px 14px',
  borderRadius: 8,
  border: '1px solid #d1d5db',
  background: active ? '#eff6ff' : '#fff',
  color: '#111827',
  cursor: 'pointer',
});

const panelStyle: React.CSSProperties = {
  background: '#fff',
  padding: 24,
  borderRadius: 14,
  border: '1px solid #e5e7eb',
};
