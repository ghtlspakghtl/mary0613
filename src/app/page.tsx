'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type UserInfo = {
  username: string;
  discordId: string | null;
  points: number;
};

const SHOP_ITEMS = [
  { id: 'vip_role', name: 'VIP 전용 역할 (30일)', price: 1000, desc: '서버 전용 색상 및 권한 부여' },
  { id: 'custom_nick', name: '커스텀 칭호권', price: 500, desc: '원하는 칭호 텍스트 설정' },
  { id: 'lucky_box', name: '랜덤 포인트 박스', price: 300, desc: '운 시험용 랜덤 박스' },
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
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ marginBottom: 8 }}>메리서버 포인트 상점</h1>
      <p style={{ color: '#9ca3af', marginBottom: 24 }}>봇 포인트와 실시간으로 연동되는 웹 상점</p>

      {msg && (
        <div style={{ padding: 12, background: '#1f2937', borderRadius: 8, marginBottom: 20 }}>
          {msg}
        </div>
      )}

      {!user ? (
        <form onSubmit={handleAuth} style={{ background: '#161b26', padding: 24, borderRadius: 12 }}>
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
              background: '#161b26',
              padding: 20,
              borderRadius: 12,
              marginBottom: 24,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div><strong>{user.username}</strong> 님</div>
              <div style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>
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
            <form onSubmit={handleLink} style={{ background: '#161b26', padding: 20, borderRadius: 12, marginBottom: 24 }}>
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

          <h2>상점 목록</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {SHOP_ITEMS.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#161b26',
                  padding: 20,
                  borderRadius: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                  <div style={{ color: '#9ca3af', fontSize: 14 }}>{item.desc}</div>
                </div>
                <button onClick={() => handleBuy(item.id)} style={primaryBtnStyle}>
                  {item.price}P 구매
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
  border: '1px solid #374151',
  background: '#0f1117',
  color: '#fff',
  boxSizing: 'border-box',
};

const primaryBtnStyle: React.CSSProperties = {
  padding: '10px 16px',
  borderRadius: 8,
  border: 'none',
  background: '#5865f2',
  color: '#fff',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const btnStyle = (active: boolean): React.CSSProperties => ({
  padding: '8px 14px',
  borderRadius: 8,
  border: '1px solid #374151',
  background: active ? '#374151' : 'transparent',
  color: '#fff',
  cursor: 'pointer',
});