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
  { id: 'kuroki_nickname_change', name: 'Kuroki(봇총괄) 닉변경권', price: 12000, desc: 'Kuroki 봇총괄 전용 닉네임 변경권' },
  { id: 'soundboard', name: '원하는 사운드보드 1개', price: 5000, desc: '원하는 사운드보드를 신청할 수 있어요.' },
  { id: 'basic_role', name: '원하는 칭호 기본 역할 1개', price: 10000, desc: '원하는 칭호 기본 역할을 신청할 수 있어요.' },
  { id: 'vip_role', name: 'VIP 역할', price: 100000, desc: '메리섭 VIP 역할' },
  { id: 'kuroki_slave', name: 'Kuroki 노예이용권', price: 30000, desc: 'Kuroki 봇총괄 전용 이용권' },
  { id: 'event_item', name: '이벤트 상품', price: 0, desc: '선착순 3명 한정 이벤트 상품' },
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
  const [tab, setTab] = useState<'shop' | 'account' | 'guide'>('shop');
  const [accountMode, setAccountMode] = useState<'password' | 'delete'>('password');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [guide, setGuide] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [resetUsername, setResetUsername] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetPassword, setResetPassword] = useState('');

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

  async function loadGuide() {
    const res = await fetch('/api/guide');
    const data = await res.json();
    setGuide(data.content || '');
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/account/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newPassword }) });
    const data = await res.json();
    setMsg(res.ok ? '비밀번호가 변경되었습니다.' : data.error);
    if (res.ok) { setCurrentPassword(''); setNewPassword(''); }
  }

  async function handleDelete() {
    if (!window.confirm('정말 탈퇴하시겠습니까? 탈퇴 후 계정은 복구할 수 없습니다.')) return;
    const password = window.prompt('탈퇴를 확인하려면 현재 비밀번호를 입력해주세요.');
    if (password === null) return;
    const res = await fetch('/api/account/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error); return; }
    setUser(null); setMsg('회원 탈퇴가 완료되었습니다.');
  }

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

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: resetUsername, code: resetCode, newPassword: resetPassword }) });
    const data = await res.json();
    setMsg(res.ok ? '비밀번호가 재설정되었습니다. 새 비밀번호로 로그인해주세요.' : data.error || '재설정 실패');
    if (res.ok) { setResetUsername(''); setResetCode(''); setResetPassword(''); }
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
  const dark = theme === 'dark';
  const colors = dark
    ? { bg: '#0b0c0e', text: '#f5f5f5', muted: '#8d9098', line: '#25272c', panel: '#121417', input: '#0f1012' }
    : { bg: '#f7f7f5', text: '#17181b', muted: '#6d7078', line: '#dedfe3', panel: '#fff', input: '#fff' };

  return (
    <main style={{ minHeight: '100vh', background: colors.bg, color: colors.text, transition: 'background .2s, color .2s' }}>
      <div style={{ maxWidth: 980, margin: '0 auto', padding: '24px 28px 80px' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${colors.line}`, paddingBottom: 20, marginBottom: 64 }}>
        <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: -1 }}>M<span style={{ color: '#2864e8' }}>.</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, color: colors.muted, fontSize: 13 }}>
          <button onClick={() => setTab('shop')} style={navButton(tab === 'shop', colors)}>상점</button>
          <button onClick={() => { setTab('guide'); loadGuide(); }} style={navButton(tab === 'guide', colors)}>이용 안내</button>
          {user && <button onClick={() => setTab('account')} style={navButton(tab === 'account', colors)}>계정 관리</button>}
          <button onClick={() => setTheme(dark ? 'light' : 'dark')} style={{ ...themeButton, color: colors.text, borderColor: colors.line }}>
            {dark ? '☼ 화이트' : '◐ 다크'}
          </button>
        </div>
      </nav>
      <header style={{ marginBottom: 52 }}>
        <div style={{ color: '#2864e8', fontSize: 12, letterSpacing: 2, fontWeight: 700 }}>MARY SERVER / SHOP</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><h1 style={{ margin: '16px 0 10px', fontSize: 44, letterSpacing: -2, lineHeight: 1.1 }}>포인트 상점</h1><span style={{ marginTop: 12, color: '#2864e8', border: '1px solid #2864e8', borderRadius: 999, padding: '5px 10px', fontSize: 11, fontWeight: 700 }}>POINT SHOP</span></div>
        <p style={{ color: colors.muted, margin: 0, fontSize: 15 }}>필요한 상품을 선택하고 포인트로 신청하세요.</p>
      </header>

      {msg && (
          <div style={{ padding: 14, background: colors.panel, border: `1px solid ${colors.line}`, color: colors.text, marginBottom: 28 }}>
          {msg}
        </div>
      )}

      {!user ? (
        <form onSubmit={handleAuth} style={{ ...panelStyle, background: colors.panel, borderColor: colors.line }}>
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
          <button type="button" onClick={() => setMsg('아이디 또는 비밀번호 찾기는 봇 관리자 또는 Kuroki에게 문의해주세요.')} style={helpButton}>아이디 또는 비밀번호를 잊으셨나요?</button>
          <details style={{ marginTop: 22, color: '#8d9098' }}><summary style={{ cursor: 'pointer' }}>재설정 키가 있나요?</summary><form onSubmit={handleResetPassword} style={{ marginTop: 14 }}><input placeholder="아이디" value={resetUsername} onChange={e => setResetUsername(e.target.value)} style={inputStyle} /><input placeholder="메리봇 재설정 키" value={resetCode} onChange={e => setResetCode(e.target.value)} style={inputStyle} /><input type="password" placeholder="새 비밀번호 (6자 이상)" value={resetPassword} onChange={e => setResetPassword(e.target.value)} style={inputStyle} /><button type="submit" style={primaryBtnStyle}>비밀번호 재설정</button></form></details>
        </form>
      ) : (
        <div>
          <div
            style={{
              background: colors.panel,
              padding: 20,
              borderRadius: 14,
              border: `1px solid ${colors.line}`,
              marginBottom: 24,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div><strong>{user.username}</strong> 님</div>
              <div style={{ color: colors.muted, fontSize: 14, marginTop: 4 }}>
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

          {tab === 'guide' && <section style={{ borderTop: `1px solid ${colors.line}`, paddingTop: 24 }}><h2>이용 안내</h2><p style={{ color: colors.muted, whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{guide}</p></section>}

          {tab === 'account' && <section style={{ borderTop: `1px solid ${colors.line}`, paddingTop: 24 }}>
            <h2>계정 관리</h2>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}><button onClick={() => setAccountMode('password')} style={btnStyle(accountMode === 'password')}>비밀번호 변경</button><button onClick={() => setAccountMode('delete')} style={btnStyle(accountMode === 'delete')}>회원 탈퇴</button></div>
            {accountMode === 'password' ? <form onSubmit={handlePassword} style={{ maxWidth: 460 }}><input type="password" placeholder="현재 비밀번호" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} style={inputStyle} /><input type="password" placeholder="새 비밀번호 (6자 이상)" value={newPassword} onChange={e => setNewPassword(e.target.value)} style={inputStyle} /><button type="submit" style={primaryBtnStyle}>비밀번호 변경</button></form> : <div><p style={{ color: colors.muted }}>탈퇴하면 웹 계정과 로그인 정보가 삭제됩니다.</p><button onClick={handleDelete} style={{ ...primaryBtnStyle, background: '#b42318' }}>회원 탈퇴</button></div>}
          </section>}

          {tab === 'shop' && !user.discordId && (
            <form onSubmit={handleLink} style={{ ...panelStyle, background: colors.panel, borderColor: colors.line, marginBottom: 48 }}>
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

          {tab === 'shop' && user.discordId && <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', borderBottom: `1px solid ${colors.line}`, paddingBottom: 14, marginBottom: 0 }}>
            <div><h2 style={{ fontSize: 20, margin: 0 }}>상품 목록</h2><span style={{ color: colors.muted, fontSize: 13 }}>원하는 상품을 골라보세요</span></div><span style={{ color: colors.muted, fontSize: 13 }}>8 items</span>
          </div>}
          {tab === 'shop' && user.discordId && <div style={{ display: 'grid' }}>
            {SHOP_ITEMS.map((item) => (
              <div
                key={item.id}
                style={{
                  background: 'transparent',
                  padding: '22px 8px',
                  borderBottom: `1px solid ${colors.line}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{item.name}</div>
                  <div style={{ color: colors.muted, fontSize: 14, marginTop: 6 }}>{item.desc}</div>
                </div>
                <button onClick={() => handleBuy(item.id)} style={primaryBtnStyle}>
                  <span style={{ marginRight: 10 }}>{item.price.toLocaleString('ko-KR')}P</span><span style={{ fontWeight: 500 }}>구매 →</span>
                </button>
              </div>
            ))}
          </div>}
        </div>
      )}
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '10px 12px',
  marginBottom: 12,
  borderRadius: 8,
  border: '1px solid #555a63',
  background: 'transparent',
  color: 'inherit',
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
  border: '1px solid #555a63',
  background: active ? 'rgba(40,100,232,.15)' : 'transparent',
  color: 'inherit',
  cursor: 'pointer',
});

const themeButton: React.CSSProperties = {
  border: '1px solid',
  background: 'transparent',
  borderRadius: 999,
  padding: '7px 11px',
  cursor: 'pointer',
  fontSize: 12,
};

const helpButton: React.CSSProperties = { marginTop: 14, display: 'block', border: 0, background: 'transparent', color: '#2864e8', cursor: 'pointer', padding: 0 };
const navButton = (active: boolean, colors: { text: string; muted: string }): React.CSSProperties => ({ border: 0, background: 'transparent', color: active ? colors.text : colors.muted, cursor: 'pointer', padding: 0, fontSize: 13 });

const panelStyle: React.CSSProperties = {
  background: '#fff',
  padding: 24,
  borderRadius: 14,
  border: '1px solid #e5e7eb',
};
