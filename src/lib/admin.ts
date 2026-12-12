import { adminDb } from '@/lib/firebaseAdmin';

export const INITIAL_ADMINS = ['choda10094zi',
  'actionmask1',
  'eden',
  'sanya',
  'stellivepan3',
  'sty0602sty',];

export async function isAdminUser(username: string | null | undefined): Promise<boolean> {
  if (!username) return false;
  const clean = String(username).trim().toLowerCase();
  if (INITIAL_ADMINS.includes(clean)) return true;

  const snap = await adminDb.collection('admin_users').doc(clean).get();
  return snap.exists && snap.data()?.active !== false;
}
