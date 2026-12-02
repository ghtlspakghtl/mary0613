export type ShopItem = {
  id: string;
  name: string;
  price: number;
  desc: string;
  tag?: string;
};

// 프론트/백엔드가 같이 쓰는 단일 상품 목록 (가격 불일치 방지)
export const SHOP_ITEMS: ShopItem[] = [
  { id: 'vip_role', name: 'VIP 전용 역할 (30일)', price: 1000, desc: '서버 전용 색상 및 권한 부여', tag: '인기' },
  { id: 'custom_nick', name: '커스텀 칭호권', price: 500, desc: '원하는 칭호 텍스트 설정' },
  { id: 'lucky_box', name: '랜덤 포인트 박스', price: 300, desc: '운 시험용 랜덤 박스' },
];

export const SHOP_ITEM_MAP: Record<string, ShopItem> = Object.fromEntries(
  SHOP_ITEMS.map((item) => [item.id, item])
);
