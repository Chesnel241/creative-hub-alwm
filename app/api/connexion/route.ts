import { NextResponse } from 'next/server';
import { validerJeton } from '@/app/actions';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const role = await validerJeton(url.searchParams.get('t') || '');
  if (!role) return NextResponse.redirect(new URL('/connexion?expire=1', url));
  return NextResponse.redirect(new URL(role === 'coordinateur' ? '/coordination' : '/missions', url));
}
