import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';

const ITEMS: Record<string, { name: string; price: number }> = {
  gifticon: { name: '5,000원 이하 기프티콘', price: 10000 },
  nickname_change: { name: '서버장 닉네임 변경권 · 1일', price: 15000 },
  kuroki_nickname_change: { name: 'Kuroki(봇총괄) 닉변경권', price: 12000 },
  soundboard: { name: '원하는 사운드보드 1개', price: 5000 },
  basic_role: { name: '원하는 칭호 기본 역할 1개', price: 10000 },
  vip_role: { name: 'VIP 역할', price: 100000 },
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
