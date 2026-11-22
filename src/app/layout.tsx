import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '메리서버 포인트 상점',
  description: '메리 봇 포인트 연동 상점',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, backgroundColor: '#0f1117', color: '#f3f4f6', fontFamily: 'sans-serif' }}>
        {children}
      </body>
    </html>
  );
}