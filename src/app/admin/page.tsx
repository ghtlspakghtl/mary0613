'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CountUp, d, fmtDate } from '@/components/ui';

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

function isToday(ms?: number) {
  if (!ms) return false;
  return new Date(ms).toDateString() === new Date().toDateString();
}

export default function AdminPage() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [purchases, setPurchases] = useState<PurchaseRow[]>([]);
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [tab, setTab] = useState<'purchases' | 'alerts'>('purchases');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (soft = false) => {
    if (soft) setRefreshing(true);
    else setStatus('loading');
    try {
      const res = await fetch('/api/admin/purchases', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || '접근할 수 없습니다.');
        setStatus('error');
        return;
      }
      setPurchases(data.purchases || []);
      setAlerts(data.alerts || []);
      setStatus('ready');
    } catch {
      setError('서버에 연결할 수 없습니다.');
      setStatus('error');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(
    () => ({
      total: purchases.reduce((s, p) => s + (Number(p.price) || 0), 0),
      count: purchases.length,
      today: purchases.filter((p) => isToday(p.createdAt)).length,
      alerts: alerts.length,
    }),
    [purchases, alerts]
  );

  const q = query.trim().toLowerCase();
  const match = (vals: unknown[]) => !q || vals.some((v) => String(v ?? '').toLowerCase().includes(q));
  const rowsP = purchases.filter((p) => match([p.username, p.discordId, p.itemName]));
  const rowsA = alerts.filter((a) => match([a.username, a.ip, a.loginMethod]));

  if (status === 'error') {
    return (
      <div className="state">
        <div>
          <p className="eyebrow">403</p>
          <h1 className="h1" style={{ fontSize: 32 }}>접근할 수 없어요</h1>
          <p className="lead" style={{ margin: '12px auto 28px' }}>{error}</p>
          <Link href="/shop" className="btn btn-line">상점으로 <span className="arrow">→</span></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <p className="eyebrow reveal">Admin</p>
          <h1 className="h1 reveal" style={d(1)}>대시보드</h1>
        </div>
        <button className="btn btn-line btn-sm reveal" style={d(2)} onClick={() => load(true)} disabled={refreshing || status === 'loading'}>
          {refreshing ? <span className="spin" /> : '새로고침'}
        </button>
      </div>

      <div className="stats">
        {[
          { k: '총 사용 포인트', v: stats.total, suffix: ' P' },
          { k: '총 구매', v: stats.count },
          { k: '오늘 구매', v: stats.today },
          { k: '로그인 보안 경고', v: stats.alerts, danger: stats.alerts > 0 },
        ].map((s, i) => (
          <div key={s.k} className="stat reveal" style={d(3 + i)}>
            <div className="kv-k">{s.k}</div>
            <div className={`big ${s.danger ? 'err' : ''}`}>
              {status === 'loading' ? <span className="sk" style={{ display: 'block', width: 80, height: 30 }} /> : <><CountUp value={s.v} />{s.suffix && <small>{s.suffix.trim()}</small>}</>}
            </div>
          </div>
        ))}
      </div>

      <div className="toolbar reveal" style={d(7)}>
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={tab === 'purchases'} className={`seg-btn ${tab === 'purchases' ? 'on' : ''}`} onClick={() => setTab('purchases')}>
            구매 내역 <span className="num muted">{purchases.length}</span>
          </button>
          <button role="tab" aria-selected={tab === 'alerts'} className={`seg-btn ${tab === 'alerts' ? 'on' : ''}`} onClick={() => setTab('alerts')}>
            보안 경고 <span className="num muted">{alerts.length}</span>
          </button>
        </div>
        <input className="input search" placeholder="검색" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="table-wrap reveal" style={d(8)}>
        {tab === 'purchases' ? (
          <table className="table" key="p">
            <thead>
              <tr><th>일시</th><th>유저</th><th>디스코드 ID</th><th>상품</th><th className="r">가격</th></tr>
            </thead>
            <tbody>
              {status === 'ready' && rowsP.length === 0 && (
                <tr><td colSpan={5} className="empty">{q ? '검색 결과가 없어요.' : '아직 구매 내역이 없어요.'}</td></tr>
              )}
              {rowsP.map((p, i) => (
                <tr key={p.id} style={d(i)}>
                  <td className="muted num">{fmtDate(p.createdAt)}</td>
                  <td>{p.username}</td>
                  <td className="mono muted">{p.discordId || '—'}</td>
                  <td>{p.itemName}</td>
                  <td className="r num">{Number(p.price).toLocaleString()} P</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="table" key="a">
            <thead>
              <tr><th>일시</th><th>유저</th><th>실패</th><th>IP</th><th className="r">방식</th></tr>
            </thead>
            <tbody>
              {rowsA.length === 0 && (
                <tr><td colSpan={5} className="empty">{q ? '검색 결과가 없어요.' : '비밀번호 5회 실패 기록이 없어요.'}</td></tr>
              )}
              {rowsA.map((a, i) => (
                <tr key={a.id} style={d(i)}>
                  <td className="muted num">{fmtDate(a.createdAtMs)}</td>
                  <td>{a.username}</td>
                  <td style={{ color: 'var(--err)' }} className="num">{a.attempts}회</td>
                  <td className="mono">{a.ip}</td>
                  <td className="r mono muted">{a.loginMethod}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="muted" style={{ fontSize: 12, marginTop: 16 }}>최근 100건까지 표시돼요.</p>
    </div>
  );
}
