import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/Providers';
import { Nav } from '@/components/Nav';
import './globals.css';

export const metadata: Metadata = {
  title: { default: '메리서버 상점', template: '%s · 메리서버 상점' },
  description: '메리 봇 포인트로 역할과 아이템을 구매하는 상점',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0b0b',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <Providers>
          <Nav />
          <main>{children}</main>
          <footer className="foot">
            <div className="wrap foot-in" style={{ padding: '28px 20px' }}>
              <span>© Mary Server</span>
              <span>디스코드 서비스 약관과 커뮤니티 가이드라인을 준수해주세요.</span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
