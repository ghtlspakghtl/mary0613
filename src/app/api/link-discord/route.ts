import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { getSessionUser } from '@/lib/session';
import { FieldValue } from 'firebase-admin/firestore';

function toMillis(expiresAt: unknown): number | null {
  if (!expiresAt) return null;
  if (typeof expiresAt === 'number') return expiresAt;
  if (typeof expiresAt === 'object' && expiresAt !== null && 'toMillis' in expiresAt && typeof (expiresAt as { toMillis: () => number }).toMillis === 'function') {
    return (expiresAt as { toMillis: () => number }).toMillis();
  }
  if (expiresAt instanceof Date) return expiresAt.getTime();
  return null;
}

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

    const keyRef = adminDb.collection('shopKeys').doc(cleanCode);
    const keySnap = await keyRef.get();

    if (!keySnap.exists) {
      return NextResponse.json({ error: '발급된 연동 코드가 없습니다.' }, { status: 400 });
    }

    const keyData = keySnap.data()!;
    const storedKey = String(keyData.key || keySnap.id).trim().toUpperCase();

    if (storedKey !== cleanCode) {
      return NextResponse.json({ error: '인증 코드가 일치하지 않습니다.' }, { status: 400 });
    }

    if (keyData.used) {
      const usedByDiscordId = String(keyData.usedByDiscordId || '').trim();
      if (usedByDiscordId && usedByDiscordId !== cleanDiscordId) {
        return NextResponse.json({ error: '이 인증 코드는 발급된 디스코드 ID와 일치하지 않습니다.' }, { status: 400 });
      }
      return NextResponse.json({ error: '이미 사용된 코드입니다.' }, { status: 400 });
    }

    const issuedDiscordId = String(
      keyData.issuedForDiscordId || keyData.discordId || keyData.targetDiscordId || keyData.ownerDiscordId || ''
    ).trim();
    if (!issuedDiscordId) {
      return NextResponse.json({ error: '대상 디스코드 ID가 지정되지 않은 인증 코드입니다. 새 코드를 발급해주세요.' }, { status: 400 });
    }
    if (issuedDiscordId !== cleanDiscordId) {
      return NextResponse.json({ error: '입력한 디스코드 ID가 인증 코드에 발급된 ID와 다릅니다.' }, { status: 400 });
    }

    const expMs = toMillis(keyData.expiresAt);
    if (expMs !== null && Date.now() > expMs) {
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

    await keyRef.update({
      used: true,
      usedBy: username,
      usedByDiscordId: cleanDiscordId,
      usedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '연동 실패' }, { status: 500 });
  }
}
