'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useToast, useUser } from '@/components/Providers';
import { CountUp, d, fmtDate, postJson } from '@/components/ui';

type Order = { id: string; itemName: string; price: number; createdAt?: number };

export default function AccountPage() {
  const { user, loading } = useUser();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!user) return;
    fetch('/api/me/orders', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data) => setOrders(data.orders || []))
      .catch(() => setOrders([]));
  }, [user]);

  if (loading || !user) {
    return (
      <div className="wrap page" aria-busy="true">
        <div className="sk" style={{ width: 70, height: 12, marginBottom: 18 }} />
        <div className="sk" style={{ width: 200, height: 40 }} />
        <div className="sk" style={{ height: 90, marginTop: 40 }} />
      </div>
    );
  }

  const linked = !!user.discordId;

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <p className="eyebrow reveal">Account</p>
          <h1 className="h1 reveal" style={d(1)}>{user.username}</h1>
        </div>
      </div>

      <div className="kv">
        <div className="reveal" style={d(2)}>
          <div className="kv-k">디스코드</div>
          <div className="kv-v">
            <span className={`dot ${linked ? 'ok' : ''}`} />
            {linked ? <span className="mono" style={{ fontSize: 16 }}>{user.discordId}</span> : '연동 안 됨'}
          </div>
        </div>
        <div className="reveal" style={d(3)}>
          <div className="kv-k">보유 포인트</div>
          <div className="kv-v"><CountUp value={user.points} /> P</div>
        </div>
        <div className="reveal" style={d(4)}>
          <div className="kv-k">구매 횟수</div>
          <div className="kv-v num">{orders ? orders.length : '—'}</div>
        </div>
      </div>

      {!linked && <LinkDiscord />}

      <section className="sec reveal" style={d(6)}>
        <div className="sec-head" style={{ borderBottom: 0, paddingBottom: 0 }}>
          <h2 className="sec-title">구매 내역</h2>
          <Link href="/shop" className="link-more">상점 가기 <span className="arrow">→</span></Link>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>일시</th><th>상품</th><th className="r">가격</th></tr>
            </thead>
            <tbody>
              {orders === null && (
                <tr><td colSpan={3}><div className="sk" style={{ height: 16 }} /></td></tr>
              )}
              {orders?.length === 0 && (
                <tr><td colSpan={3} className="empty">아직 구매한 상품이 없어요.</td></tr>
              )}
              {orders?.map((o, i) => (
                <tr key={o.id} style={d(i)}>
                  <td className="muted num">{fmtDate(o.createdAt)}</td>
                  <td>{o.itemName}</td>
                  <td className="r num">{Number(o.price).toLocaleString()} P</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function LinkDiscord() {
  const { refresh } = useUser();
  const toast = useToast();
  const [discordId, setDiscordId] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errKey, setErrKey] = useState(0);
  const badId = discordId.length > 0 && !/^\d{15,21}$/.test(discordId);
  const canSubmit = !!discordId && !!code && !badId && !busy;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setError('');
    const { ok, data } = await postJson('/api/link-discord', { discordId, code });
    setBusy(false);
    if (!ok) {
      setError(data.error || '연동에 실패했습니다.');
      setErrKey((k) => k + 1);
      return;
    }
    toast('디스코드 계정을 연동했어요.');
    await refresh();
  }

  return (
    <section className="sec">
      <div className="sec-head reveal" style={d(5)}>
        <h2 className="sec-title">디스코드 연동</h2>
      </div>
      <div className="two">
        <ol className="ol reveal" style={d(5)}>
          <li><span>디스코드 <b>설정 → 고급 → 개발자 모드</b>를 켜요.</span></li>
          <li><span>내 프로필을 우클릭해 <b>사용자 ID 복사</b>를 눌러요.</span></li>
          <li><span>메리 봇에게서 <b>일회용 인증 코드</b>를 받아요.</span></li>
          <li><span>두 값을 입력하고 연동하면 끝이에요.</span></li>
        </ol>
        <form onSubmit={onSubmit} noValidate className="reveal" style={d(6)}>
          <div className="field">
            <label className="label" htmlFor="discordId">디스코드 사용자 ID</label>
            <input id="discordId" className={`input mono ${badId ? 'bad' : ''}`} inputMode="numeric"
              placeholder="123456789012345678" value={discordId}
              onChange={(e) => setDiscordId(e.target.value.replace(/\D/g, ''))} />
            {badId && <span className="help bad">15~21자리 숫자예요.</span>}
          </div>
          <div className="field">
            <label className="label" htmlFor="code">인증 코드</label>
            <input id="code" className="input mono" placeholder="봇에서 받은 코드" value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </div>
          {error && <p key={errKey} className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={!canSubmit}>
            {busy ? <span className="spin" /> : <>연동하기 <span className="arrow">→</span></>}
          </button>
        </form>
      </div>
    </section>
  );
}
