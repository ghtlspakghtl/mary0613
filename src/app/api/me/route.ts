import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
export const dynamic = 'force-dynamic';

export async function GET() {
  const username = await getSessionUser();
  if (!username) {
    return NextResponse.json({ user: null });
  }

  const webSnap = await adminDb.collection('web_users').doc(username).get();
  if (!webSnap.exists) {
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
      guide: (await adminDb.collection('site_settings').doc('guide').get()).data()?.content || '이용 안내가 아직 등록되지 않았습니다.',
    },
  }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
}
