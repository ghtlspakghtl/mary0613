import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="state">
      <div>
        <p className="eyebrow reveal">404</p>
        <h1 className="h1 reveal" style={{ '--i': 1 } as React.CSSProperties}>페이지를 찾을 수 없어요</h1>
        <p className="lead reveal" style={{ '--i': 2, margin: '12px auto 28px' } as React.CSSProperties}>
          주소가 바뀌었거나 삭제된 페이지예요.
        </p>
        <Link href="/" className="btn btn-line reveal" style={{ '--i': 3 } as React.CSSProperties}>
          홈으로 <span className="arrow">→</span>
        </Link>
      </div>
    </div>
  );
}
