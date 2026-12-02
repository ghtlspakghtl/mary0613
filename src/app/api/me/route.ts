import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { clearSession, getSessionUser } from '@/lib/session';
import { isAdminUser } from '@/lib/admin';

export async function GET() {
  const username = await getSessionUser();
  if (!username) {
    return NextResponse.json({ user: null });
  }

  const webSnap = await adminDb.collection('web_users').doc(username).get();
  if (!webSnap.exists) {
    // 토큰은 유효한데 계정이 없음(삭제 등) → 쿠키를 지워야 미들웨어가 /login 을 막지 않는다
    clearSession();
    return NextResponse.json({ user: null });
  }

  const webData = webSnap.data()!;
  let points = 0;

  if (webData.discordId) {
    const discordSnap = await adminDb.collection('users').doc(webData.discordId).get();
    if (discordSnap.exists) {
      points = Number(discordSnap.data()?.points || 0);
    }
  }

  return NextResponse.json({
    user: {
      username: webData.username,
      discordId: webData.discordId || null,
      points,
      isAdmin: await isAdminUser(username),
    },
  });
}