'use client';

import { useEffect, useRef, useState } from 'react';

/** 순차 등장 애니메이션 딜레이 인덱스 */
export const d = (i: number) => ({ '--i': i }) as React.CSSProperties;

export async function postJson(url: string, body?: unknown) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data: data as { error?: string; [k: string]: unknown } };
  } catch {
    return { ok: false, data: { error: '서버에 연결할 수 없습니다.' } as { error?: string; [k: string]: unknown } };
  }
}

export function safeNext(v: string | null, fallback = '/shop') {
  return v && v.startsWith('/') && !v.startsWith('//') ? v : fallback;
}

export const fmtDate = (ms?: number) =>
  ms ? new Date(ms).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }) : '-';

/** 숫자가 바뀔 때 부드럽게 카운트 */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const current = useRef(0); // 화면에 실제로 표시 중인 값

  useEffect(() => {
    const start = current.current;
    const end = value;
    if (start === end) return;
    const set = (v: number) => {
      current.current = v;
      setShown(v);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(end);
      return;
    }
    const t0 = performance.now();
    const dur = 800;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      set(Math.round(start + (end - start) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className="num">{shown.toLocaleString()}</span>;
}

/** 열림/닫힘 애니메이션이 있는 모달 */
export function Modal({
  open,
  onClose,
  locked,
  children,
}: {
  open: boolean;
  onClose: () => void;
  locked?: boolean;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const t = setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !locked) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, locked, onClose]);

  if (!mounted) return null;
  return (
    <div className={`backdrop ${closing ? 'out' : ''}`} onMouseDown={() => !locked && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
