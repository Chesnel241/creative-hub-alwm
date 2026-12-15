import 'server-only';
import { neon } from '@neondatabase/serverless';
import { randomBytes } from 'crypto';
import type { Demande, Statut, Utilisateur, Evenement } from './types';
import { correspond } from './texte';

export const MODE_DEMO = !process.env.DATABASE_URL;

type Nouvelle = Omit<Demande, 'id' | 'token' | 'statut' | 'creatifId' | 'creatifNom' | 'livrable' | 'version' | 'historique' | 'creeLe' | 'majLe'>;
type Patch = Partial<Omit<Demande, 'id' | 'token'>>;

const maintenant = () => new Date().toISOString();
const jeton = (n = 18) => randomBytes(n).toString('base64url');

/* ---------- Postgres (Neon) ---------- */
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
let schemaPret: Promise<void> | null = null;
function schema() {
  if (!sql) return Promise.resolve();
  if (!schemaPret) {
    schemaPret = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS demandes (id SERIAL PRIMARY KEY, token TEXT UNIQUE NOT NULL, statut TEXT NOT NULL, creatif_id INT, data JSONB NOT NULL, cree_le TIMESTAMPTZ DEFAULT now(), maj_le TIMESTAMPTZ DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS utilisateurs (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, nom TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'creatif')`;
      await sql`CREATE TABLE IF NOT EXISTS jetons (token TEXT PRIMARY KEY, email TEXT NOT NULL, expire TIMESTAMPTZ NOT NULL)`;
    })().catch((e) => { schemaPret = null; throw e; });
  }
  return schemaPret;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function ligne(r: any): Demande {
  return { ...(r.data as Demande), id: r.id, token: r.token, statut: r.statut, creatifId: r.creatif_id, creeLe: new Date(r.cree_le).toISOString(), majLe: new Date(r.maj_le).toISOString() };
}

/* ---------- Mémoire (mode démo) ---------- */
type Memoire = { demandes: Demande[]; users: Utilisateur[]; jetons: { token: string; email: string; expire: number }[]; seq: number; useq: number };
const g = globalThis as unknown as { __chMem?: Memoire };
function mem(): Memoire {
  if (!g.__chMem) {
    const j = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    const base = (i: number, p: Partial<Demande>): Demande => ({
      id: i, token: jeton(), type: 'Flyer', evenement: '', dateEvenement: null, langue: 'Français', usage: 'WhatsApp et réseaux', texte: '',
      fichiers: [], lien: '', contactMode: 'whatsapp', contact: '+241 00 00 00 00', nom: '', eglise: '', pays: '', statut: 'sans_creatif',
      creatifId: null, creatifNom: null, livrable: null, version: 0, historique: [{ date: maintenant(), texte: 'Demande envoyée' }], creeLe: maintenant(), majLe: maintenant(), ...p
    });
    g.__chMem = {
      seq: 4, useq: 0, users: [], jetons: [],
      demandes: [
        base(1, { type: 'Flyer', evenement: 'Culte de réjouissance', dateEvenement: j(4), nom: 'Marie Ndong', eglise: 'Créteil', pays: 'France', texte: 'Grand culte de réjouissance, samedi à 15h. Exemple de démonstration.', statut: 'sans_creatif' }),
        base(2, { type: 'Vidéo', evenement: 'Convention internationale', dateEvenement: j(8), langue: 'Anglais', usage: 'Réseaux sociaux', nom: 'Samuel Kato', eglise: 'Kampala', pays: 'Ouganda', texte: 'Teaser court pour annoncer la convention. Exemple de démonstration.', statut: 'sans_creatif' }),
        base(3, { type: 'Affiche', evenement: 'Veillée de prière', dateEvenement: j(10), nom: 'Grâce Obame', eglise: 'Libreville', pays: 'Gabon', texte: 'Affiche sobre avec horaires et adresse. Exemple de démonstration.', statut: 'a_verifier' }),
        base(4, { type: 'Flyer', evenement: 'Noël de la jeunesse', dateEvenement: j(6), nom: 'Paul Essono', eglise: 'Douala', pays: 'Cameroun', texte: 'Exemple de démonstration.', statut: 'sans_creatif' })
      ]
    };
  }
  return g.__chMem;
}

/* ---------- API ---------- */
export async function creerDemande(n: Nouvelle): Promise<Demande> {
  const token = jeton();
  const d: Demande = { ...n, id: 0, token, statut: 'a_verifier', creatifId: null, creatifNom: null, livrable: null, version: 0, historique: [{ date: maintenant(), texte: 'Demande envoyée' }], creeLe: maintenant(), majLe: maintenant() };
  if (sql) {
    await schema();
    const r = await sql`INSERT INTO demandes (token, statut, data) VALUES (${token}, ${d.statut}, ${JSON.stringify(d)}) RETURNING *`;
    return ligne(r[0]);
  }
  const m = mem(); d.id = ++m.seq; m.demandes.push(d); return d;
}

export async function demandeParToken(token: string): Promise<Demande | null> {
  if (sql) { await schema(); const r = await sql`SELECT * FROM demandes WHERE token = ${token}`; return r[0] ? ligne(r[0]) : null; }
  return mem().demandes.find((d) => d.token === token) || null;
}

export async function demandeParId(id: number): Promise<Demande | null> {
  if (sql) { await schema(); const r = await sql`SELECT * FROM demandes WHERE id = ${id}`; return r[0] ? ligne(r[0]) : null; }
  return mem().demandes.find((d) => d.id === id) || null;
}

export async function listerDemandes(statuts?: Statut[]): Promise<Demande[]> {
  let all: Demande[];
  if (sql) { await schema(); const r = await sql`SELECT * FROM demandes ORDER BY cree_le DESC LIMIT 500`; all = r.map(ligne); }
  else all = [...mem().demandes].sort((a, b) => b.creeLe.localeCompare(a.creeLe));
  return statuts ? all.filter((d) => statuts.includes(d.statut)) : all;
}

export async function compterMissionsEnAttente(): Promise<number> {
  if (sql) { await schema(); const r = await sql`SELECT count(*)::int AS n FROM demandes WHERE statut = 'sans_creatif'`; return r[0].n as number; }
  return mem().demandes.filter((d) => d.statut === 'sans_creatif').length;
}

/** Recherche tolérante par nom, prénom, église ou pays. Ne renvoie que des informations non sensibles. */
export async function rechercherParNom(q: string) {
  const all = await listerDemandes();
  return all
    .filter((d) => correspond(q, `${d.nom} ${d.eglise} ${d.pays}`))
    .slice(0, 8)
    .map((d) => ({ initiale: d.nom.split(' ').map((p, i) => (i === 0 ? p : p[0] + '.')).join(' '), type: d.type, evenement: d.evenement, pays: d.pays, statut: d.statut, creeLe: d.creeLe, id: d.id }));
}

export async function majDemande(id: number, patch: Patch, evenement?: string): Promise<Demande | null> {
  const d = await demandeParId(id);
  if (!d) return null;
  const histo: Evenement[] = evenement ? [...d.historique, { date: maintenant(), texte: evenement }] : d.historique;
  const n: Demande = { ...d, ...patch, historique: histo, majLe: maintenant() };
  if (sql) {
    await sql`UPDATE demandes SET statut = ${n.statut}, creatif_id = ${n.creatifId}, data = ${JSON.stringify(n)}, maj_le = now() WHERE id = ${id}`;
    return n;
  }
  const m = mem(); m.demandes = m.demandes.map((x) => (x.id === id ? n : x)); return n;
}

export async function utilisateurParEmail(email: string): Promise<Utilisateur | null> {
  if (sql) { await schema(); const r = await sql`SELECT * FROM utilisateurs WHERE email = ${email}`; return (r[0] as Utilisateur) || null; }
  return mem().users.find((u) => u.email === email) || null;
}

export async function utilisateurParId(id: number): Promise<Utilisateur | null> {
  if (sql) { await schema(); const r = await sql`SELECT * FROM utilisateurs WHERE id = ${id}`; return (r[0] as Utilisateur) || null; }
  return mem().users.find((u) => u.id === id) || null;
}

export async function enregistrerUtilisateur(email: string, nom: string, role: Utilisateur['role']): Promise<Utilisateur> {
  if (sql) {
    await schema();
    const r = await sql`INSERT INTO utilisateurs (email, nom, role) VALUES (${email}, ${nom}, ${role}) ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role, nom = CASE WHEN utilisateurs.nom = '' THEN EXCLUDED.nom ELSE utilisateurs.nom END RETURNING *`;
    return r[0] as Utilisateur;
  }
  const m = mem(); let u = m.users.find((x) => x.email === email);
  if (u) { u.role = role; if (!u.nom) u.nom = nom; } else { u = { id: ++m.useq, email, nom, role }; m.users.push(u); }
  return u;
}

export async function creerJetonConnexion(email: string): Promise<string> {
  const t = jeton(24), exp = new Date(Date.now() + 30 * 60000);
  if (sql) { await schema(); await sql`INSERT INTO jetons (token, email, expire) VALUES (${t}, ${email}, ${exp.toISOString()})`; return t; }
  mem().jetons.push({ token: t, email, expire: exp.getTime() }); return t;
}

export async function consommerJeton(t: string): Promise<string | null> {
  if (sql) {
    await schema();
    const r = await sql`DELETE FROM jetons WHERE token = ${t} RETURNING email, expire`;
    if (!r[0] || new Date(r[0].expire as string).getTime() < Date.now()) return null;
    return r[0].email as string;
  }
  const m = mem(), i = m.jetons.findIndex((j) => j.token === t);
  if (i < 0) return null;
  const [j] = m.jetons.splice(i, 1);
  return j.expire < Date.now() ? null : j.email;
}
