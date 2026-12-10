import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
export const dynamic = 'force-dynamic';

export async function GET() {
  const snap = await adminDb.collection('site_settings').doc('guide').get();
  return NextResponse.json(
    { content: snap.data()?.content || '이용 안내가 아직 등록되지 않았습니다.' },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
