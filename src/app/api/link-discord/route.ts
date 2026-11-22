import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  try {
    const username = await getSessionUser();
    if (!username) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const { discordId, code } = await req.json();
    const cleanDiscordId = String(discordId || '').trim();
    const cleanCode = String(code || '').trim().toUpperCase();

    if (!cleanDiscordId || !cleanCode) {
      return NextResponse.json({ error: '디코 UUID와 인증 코드를 둘 다 입력해주세요.' }, { status: 400 });
    }

    // 봇에서 발급해 저장한 일회용 연동 코드 컬렉션: link_codes/{discordId}
    const codeRef = adminDb.collection('link_codes').doc(cleanDiscordId);
    const codeSnap = await codeRef.get();

    if (!codeSnap.exists) {
      return NextResponse.json({ error: '발급된 연동 코드가 없습니다.' }, { status: 400 });
    }

    const codeData = codeSnap.data()!;
    if (codeData.code !== cleanCode) {
      return NextResponse.json({ error: '인증 코드가 일치하지 않습니다.' }, { status: 400 });
    }
    if (codeData.expiresAt && Date.now() > codeData.expiresAt) {
      await codeRef.delete();
      return NextResponse.json({ error: '만료된 코드입니다. 다시 발급받아주세요.' }, { status: 400 });
    }

    // 다른 웹 계정이 이미 이 디코 ID를 연동했는지 확인
    const dupQuery = await adminDb
      .collection('web_users')
      .where('discordId', '==', cleanDiscordId)
      .limit(1)
      .get();

    if (!dupQuery.empty && dupQuery.docs[0].id !== username) {
      return NextResponse.json({ error: '이미 다른 계정에 연동된 디코 ID입니다.' }, { status: 409 });
    }

    await adminDb.collection('web_users').doc(username).update({
      discordId: cleanDiscordId,
      linkedAt: Date.now(),
    });

    await codeRef.delete();

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '연동 실패' }, { status: 500 });
  }
}