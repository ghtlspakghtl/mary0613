import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';

export async function GET() {
  try {
    const username = await getSessionUser();
    if (!username) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    // 복합 인덱스 없이 동작하도록 where 만 쓰고 정렬은 메모리에서
    const snap = await adminDb.collection('orders').where('username', '==', username).get();
    const orders = snap.docs
      .map((d) => {
        const o = d.data();
        return { id: d.id, itemName: o.itemName, price: o.price, createdAt: o.createdAt };
      })
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 50);

    return NextResponse.json({ ok: true, orders });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '구매 내역 조회 실패' }, { status: 500 });
  }
}
