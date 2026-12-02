'use client';

import Link from 'next/link';
import { useUser } from '@/components/Providers';
import { d } from '@/components/ui';
import { SHOP_ITEMS } from '@/lib/shopItems';

const STEPS = [
  { t: '계정 만들기', p: '아이디와 비밀번호만으로 바로 가입할 수 있어요.' },
  { t: '디스코드 연동', p: '메리 봇에게 받은 일회용 코드로 내 디스코드 계정을 연결해요.' },
  { t: '포인트로 구매', p: '서버에서 모은 포인트가 그대로 반영돼요. 구매도 즉시 처리돼요.' },
];

export default function LandingPage() {
  const { user, loading } = useUser();

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow reveal">Mary Server — Point Shop</p>
          <h1 className="hero-title">
            <span className="line"><span style={d(0)}>모은 포인트로</span></span>
            <span className="line"><span style={d(1)} className="dim">바로 사는 상점.</span></span>
          </h1>
          <p className="lead reveal" style={d(5)}>
            메리 봇에서 쌓은 포인트로 역할과 아이템을 구매하세요. 디스코드 계정만 연동하면 됩니다.
          </p>
          <div className="hero-cta reveal" style={{ ...d(6), visibility: loading ? 'hidden' : undefined }}>
            {user ? (
              <Link href="/shop" className="btn btn-primary btn-lg">
                상점으로 <span className="arrow">→</span>
              </Link>
            ) : (
              <>
                <Link href="/register" className="btn btn-primary btn-lg">
                  시작하기 <span className="arrow">→</span>
                </Link>
                <Link href="/login" className="btn btn-line btn-lg">로그인</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="steps">
          {STEPS.map((s, i) => (
            <div key={s.t} className="step reveal" style={d(7 + i)}>
              <span className="step-n num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.t}</h3>
              <p>{s.p}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap sec" style={{ paddingBottom: 96 }}>
        <div className="sec-head reveal" style={d(10)}>
          <h2 className="sec-title">판매 중인 상품</h2>
          <Link href="/shop" className="link-more">전체 보기 <span className="arrow">→</span></Link>
        </div>
        <ul className="rows">
          {SHOP_ITEMS.map((item, i) => (
            <li key={item.id} className="row reveal" style={d(11 + i)}>
              <span className="row-idx num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <div className="row-name">
                  {item.name}
                  {item.tag && <span className="tag">{item.tag}</span>}
                </div>
                <div className="row-desc">{item.desc}</div>
              </div>
              <div className="row-end">
                <div className="row-price num">{item.price.toLocaleString()} P</div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
