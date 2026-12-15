import 'server-only';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'crypto';
import { utilisateurParId } from './db';
import type { Utilisateur } from './types';

const SECRET = process.env.AUTH_SECRET || 'creative-hub-demo-secret-a-changer';
const COOKIE = 'ch_session';

const signer = (v: string) => createHmac('sha256', SECRET).update(v).digest('base64url');

export function estCoordinateur(email: string) {
  return (process.env.COORDINATOR_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());
}

export async function ouvrirSession(userId: number) {
  const exp = Date.now() + 30 * 86400000;
  const v = `${userId}.${exp}`;
  (await cookies()).set(COOKIE, `${v}.${signer(v)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 86400 });
}

export async function fermerSession() {
  (await cookies()).delete(COOKIE);
}

export async function utilisateurCourant(): Promise<Utilisateur | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  const [id, exp, sig] = c.split('.');
  if (!id || !exp || !sig) return null;
  const attendu = Buffer.from(signer(`${id}.${exp}`)), recu = Buffer.from(sig);
  if (attendu.length !== recu.length || !timingSafeEqual(attendu, recu) || Number(exp) < Date.now()) return null;
  return utilisateurParId(Number(id));
}
