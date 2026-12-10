import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
export async function GET() {
  const snap = await adminDb.collection('site_settings').doc('guide').get();
  return NextResponse.json({ content: snap.data()?.content || '이용 안내가 아직 등록되지 않았습니다.' });
}
