'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useToast, useUser } from '@/components/Providers';
import { CountUp, Modal, d, postJson } from '@/components/ui';
import { SHOP_ITEMS, type ShopItem } from '@/lib/shopItems';

export default function ShopPage() {
  const { user, loading, refresh } = useUser();
  const toast = useToast();
  const [item, setItem] = useState<ShopItem | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  if (loading || !user) return <ShopSkeleton />;

  const linked = !!user.discordId;

  async function buy() {
    if (!item || busy) return;
    setBusy(true);
    const { ok, data } = await postJson('/api/shop/buy', { itemId: item.id });
    setBusy(false);
    setOpen(false);
    if (!ok) {
      toast(data.error || '구매에 실패했습니다.', 'err');
      return;
    }
    toast(`${data.itemName} 구매 완료`);
    await refresh();
  }

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <p className="eyebrow reveal">Shop</p>
          <h1 className="h1 reveal" style={d(1)}>상점</h1>
        </div>
        <div className="reveal" style={d(2)}>
          <div className="kv-k">보유 포인트</div>
          <div className="big"><CountUp value={user.points} /><small>P</small></div>
        </div>
      </div>

      {!linked && (
        <div className="notice reveal" style={d(3)}>
          <span><span className="dot" />디스코드 계정을 연동해야 구매할 수 있어요.</span>
          <Link href="/account" className="btn btn-line btn-sm">연동하기 <span className="arrow">→</span></Link>
        </div>
      )}

      <ul className="rows">
        {SHOP_ITEMS.map((it, i) => {
          const short = it.price - user.points;
          const can = linked && short <= 0;
          return (
            <li key={it.id} className={`row reveal ${can ? '' : 'locked'}`} style={d(4 + i)}>
              <span className="row-idx num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <div className="row-name">
                  {it.name}
                  {it.tag && <span className="tag">{it.tag}</span>}
                </div>
                <div className="row-desc">{it.desc}</div>
              </div>
              <div className="row-end">
                <div>
                  <div className="row-price num">{it.price.toLocaleString()} P</div>
                  {!linked ? (
                    <div className="row-note">연동 필요</div>
                  ) : short > 0 ? (
                    <div className="row-note num">{short.toLocaleString()} P 부족</div>
                  ) : null}
                </div>
                <button
                  className="btn btn-primary"
                  disabled={!can}
                  onClick={() => {
                    setItem(it);
                    setOpen(true);
                  }}
                >
                  구매
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <Modal open={open} onClose={close} locked={busy}>
        {item && (
          <>
            <h3>{item.name}</h3>
            <p>구매 후에는 취소할 수 없어요.</p>
            <div className="sum">
              <div><span>보유 포인트</span><span>{user.points.toLocaleString()} P</span></div>
              <div><span>상품 가격</span><span>− {item.price.toLocaleString()} P</span></div>
              <div className="total"><span>구매 후 잔액</span><span>{(user.points - item.price).toLocaleString()} P</span></div>
            </div>
            <div className="sheet-actions">
              <button className="btn btn-line" onClick={close} disabled={busy}>취소</button>
              <button className="btn btn-primary" onClick={buy} disabled={busy} autoFocus>
                {busy ? <span className="spin" /> : '구매하기'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

function ShopSkeleton() {
  return (
    <div className="wrap page" aria-busy="true">
      <div className="page-head">
        <div>
          <div className="sk" style={{ width: 60, height: 12, marginBottom: 18 }} />
          <div className="sk" style={{ width: 120, height: 40 }} />
        </div>
        <div className="sk" style={{ width: 140, height: 44 }} />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ padding: '30px 0', borderBottom: '1px solid var(--line)', display: 'flex', gap: 24 }}>
          <div className="sk" style={{ width: 24, height: 14 }} />
          <div style={{ flex: 1 }}>
            <div className="sk" style={{ width: '40%', height: 18 }} />
            <div className="sk" style={{ width: '60%', height: 14, marginTop: 10 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
