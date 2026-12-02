// 라우트 이동마다 다시 마운트되어 페이지 전환 애니메이션을 준다
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
