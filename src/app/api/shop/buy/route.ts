import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';

const ITEMS: Record<string, { name: string; price: number }> = {
  vip_role: { name: 'VIP 전용 역할 (30일)', price: 1000 },
  custom_nick: { name: '커스텀 칭호권', price: 500 },
  lucky_box: { name: '랜덤 포인트 박스', price: 300 },
};

export async function POST(req: NextRequest) {
  try {
    const username = await getSessionUser();
    if (!username) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const { itemId } = await req.json();
    const item = ITEMS[String(itemId)];
    if (!item) {
      return NextResponse.json({ error: '존재하지 않는 상품입니다.' }, { status: 400 });
    }

    const webSnap = await adminDb.collection('web_users').doc(username).get();
    const discordId = webSnap.data()?.discordId;
    if (!discordId) {
      return NextResponse.json({ error: '먼저 디스코드 계정을 연동해주세요.' }, { status: 400 });
    }

    const userPointRef = adminDb.collection('users').doc(discordId);
    const orderRef = adminDb.collection('orders').doc();

    const newPoints = await adminDb.runTransaction(async (tx) => {
      const pointSnap = await tx.get(userPointRef);
      const current = Number(pointSnap.data()?.points || 0);

      if (current < item.price) {
        throw new Error('INSUFFICIENT_POINTS');
      }

      const updated = current - item.price;
      tx.set(userPointRef, { points: updated }, { merge: true });
      tx.set(orderRef, {
        username,
        discordId,
        itemId,
        itemName: item.name,
        price: item.price,
        createdAt: Date.now(),
      });

      return updated;
    });

    return NextResponse.json({ ok: true, points: newPoints, itemName: item.name });
  } catch (e: unknown) {
    if (e instanceof Error && e.message === 'INSUFFICIENT_POINTS') {
      return NextResponse.json({ error: '포인트가 부족합니다.' }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: '결제 처리 실패' }, { status: 500 });
  }
}