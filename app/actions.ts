'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { put } from '@vercel/blob';
import { creerDemande, demandeParId, demandeParToken, majDemande, rechercherParNom, creerJetonConnexion, consommerJeton, enregistrerUtilisateur, utilisateurParEmail, utilisateurParId, MODE_DEMO } from '@/lib/db';
import { utilisateurCourant, ouvrirSession, fermerSession, estCoordinateur } from '@/lib/auth';
import { prevenirDemandeur, envoyerEmail, urlSite } from '@/lib/notifier';
import type { Fichier } from '@/lib/types';

const txt = (f: FormData, k: string, max = 2000) => String(f.get(k) || '').trim().slice(0, max);

async function televerser(f: FormData, cle: string): Promise<Fichier[]> {
  const fichiers = f.getAll(cle).filter((x): x is File => x instanceof File && x.size > 0);
  if (!fichiers.length || !process.env.BLOB_READ_WRITE_TOKEN) return [];
  const ok: Fichier[] = [];
  for (const fi of fichiers.slice(0, 6)) {
    if (fi.size > 4 * 1024 * 1024) continue;
    const b = await put(`demandes/${Date.now()}-${fi.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`, fi, { access: 'public' });
    ok.push({ nom: fi.name, url: b.url });
  }
  return ok;
}

async function prevenirCoordinateurs(sujet: string, texte: string) {
  const liste = (process.env.COORDINATOR_EMAILS || '').split(',').map((e) => e.trim()).filter(Boolean);
  await Promise.all(liste.map((e) => envoyerEmail(e, sujet, `${texte}\n\n${urlSite()}/coordination`)));
}

export async function envoyerDemande(_: unknown, f: FormData): Promise<{ erreur?: string }> {
  const nom = txt(f, 'nom', 120), contact = txt(f, 'contact', 160), contactMode = txt(f, 'contactMode') === 'email' ? 'email' : 'whatsapp';
  const indicatif = txt(f, 'indicatif', 8), evenement = txt(f, 'evenement', 160), eglise = txt(f, 'eglise', 120);
  if (!nom || !contact || !evenement) return { erreur: 'Merci d’indiquer le nom de l’événement, votre nom et votre contact.' };
  if (contactMode === 'email' && !/^\S+@\S+\.\S+$/.test(contact)) return { erreur: 'Cette adresse email ne semble pas complète. Vérifiez-la.' };
  if (contactMode === 'whatsapp' && contact.replace(/\D/g, '').length < 6) return { erreur: 'Ce numéro WhatsApp semble trop court. Vérifiez-le.' };
  const [pays = '', ville = ''] = eglise.split(' · ');
  let fichiers: Fichier[] = [];
  try { fichiers = await televerser(f, 'fichiers'); } catch (e) { console.error(e); }
  const d = await creerDemande({
    type: txt(f, 'type', 60) || 'Autre', evenement, dateEvenement: txt(f, 'date', 10) || null, langue: txt(f, 'langue', 40) || 'Français',
    usage: txt(f, 'usage', 60), texte: txt(f, 'texte', 4000), fichiers, lien: txt(f, 'lien', 500),
    contactMode, contact: contactMode === 'whatsapp' ? `${indicatif} ${contact}`.trim() : contact, nom,
    eglise: ville || eglise, pays: pays || ''
  });
  await prevenirDemandeur(d, `votre demande « ${d.type} · ${d.evenement} » est bien enregistrée. Un coordinateur va la vérifier. Pour ajouter une information, répondez à ce message.`);
  await prevenirCoordinateurs(`Nouvelle demande : ${d.type} · ${d.evenement}`, `${d.nom} (${d.eglise}, ${d.pays}) a envoyé une demande.`);
  redirect(`/demande/envoyee?t=${d.token}`);
}

export async function rechercher(q: string) {
  if (!q || q.trim().length < 2) return [];
  return rechercherParNom(q.slice(0, 80));
}

export async function ajouterInfo(token: string, f: FormData) {
  const d = await demandeParToken(token);
  const info = txt(f, 'info', 2000);
  if (!d || !info) return;
  await majDemande(d.id, { texte: `${d.texte}\n\nAjout du demandeur : ${info}` }, 'Information ajoutée par le demandeur');
  revalidatePath(`/suivi/${token}`);
}

async function exiger(role?: 'coordinateur') {
  const u = await utilisateurCourant();
  if (!u) redirect('/connexion');
  if (role && u.role !== 'coordinateur') redirect('/connexion?refus=1');
  return u;
}

export async function prendreMission(id: number) {
  const u = await exiger();
  const d = await demandeParId(id);
  if (!d || d.statut !== 'sans_creatif') { revalidatePath('/missions'); return; }
  const n = await majDemande(id, { statut: 'en_cours', creatifId: u.id, creatifNom: u.nom || u.email }, `Prise en charge par ${u.nom || 'un créatif'}`);
  if (n) await prevenirDemandeur(n, `bonne nouvelle : un créatif réalise votre ${n.type.toLowerCase()} pour « ${n.evenement} ».`);
  await prevenirCoordinateurs(`Mission prise : ${d.evenement}`, `${u.nom || u.email} a pris la mission « ${d.type} · ${d.evenement} ».`);
  revalidatePath('/missions'); revalidatePath('/');
}

export async function envoyerTravail(id: number, f: FormData) {
  const u = await exiger();
  const d = await demandeParId(id);
  if (!d || d.creatifId !== u.id || !['en_cours'].includes(d.statut)) return;
  let livrable: Fichier | null = null;
  try { livrable = (await televerser(f, 'fichier'))[0] || null; } catch (e) { console.error(e); }
  const lien = txt(f, 'lien', 500);
  if (!livrable && lien) livrable = { nom: 'Lien du travail', url: lien };
  if (!livrable) return;
  await majDemande(id, { statut: 'a_valider', livrable, version: d.version + 1 }, `Version ${d.version + 1} envoyée pour validation`);
  await prevenirCoordinateurs(`Travail à valider : ${d.evenement}`, `${u.nom || u.email} a envoyé la version ${d.version + 1}.`);
  revalidatePath('/missions');
}

export async function verifierDemande(id: number) {
  await exiger('coordinateur');
  await majDemande(id, { statut: 'sans_creatif' }, 'Demande vérifiée, publiée pour les créatifs');
  revalidatePath('/coordination'); revalidatePath('/');
}

export async function validerTravail(id: number) {
  await exiger('coordinateur');
  const n = await majDemande(id, { statut: 'livree' }, 'Travail validé et livré');
  if (n?.livrable) await prevenirDemandeur(n, `votre ${n.type.toLowerCase()} est prêt ! Téléchargez-le ici : ${n.livrable.url}`);
  revalidatePath('/coordination');
}

export async function demanderCorrection(id: number, f: FormData) {
  await exiger('coordinateur');
  const note = txt(f, 'note', 1000) || 'Corrections demandées';
  const n = await majDemande(id, { statut: 'en_cours' }, `Correction demandée : ${note}`);
  if (n?.creatifId) {
    const c = await utilisateurParId(n.creatifId);
    if (c) await envoyerEmail(c.email, `Correction demandée : ${n.evenement}`, `Bonjour ${c.nom},\n\nLe coordinateur demande une correction :\n${note}\n\n${urlSite()}/missions?id=${n.id}`);
  }
  revalidatePath('/coordination');
}

export async function annulerDemande(id: number) {
  await exiger('coordinateur');
  await majDemande(id, { statut: 'annulee' }, 'Demande annulée par la coordination');
  revalidatePath('/coordination'); revalidatePath('/');
}

export async function demanderLien(_: unknown, f: FormData): Promise<{ ok?: boolean; lienDemo?: string; erreur?: string }> {
  const email = txt(f, 'email', 160).toLowerCase(), nom = txt(f, 'nom', 120);
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erreur: 'Indiquez une adresse email valide.' };
  const existant = await utilisateurParEmail(email);
  await enregistrerUtilisateur(email, nom || existant?.nom || email.split('@')[0], estCoordinateur(email) || (MODE_DEMO && !process.env.COORDINATOR_EMAILS) ? 'coordinateur' : existant?.role || 'creatif');
  const t = await creerJetonConnexion(email);
  const lien = `${urlSite()}/api/connexion?t=${t}`;
  const envoye = await envoyerEmail(email, 'Votre lien de connexion Creative Hub', `Bonjour,\n\nCliquez sur ce lien pour vous connecter (valable 30 minutes) :\n${lien}\n\nSi vous n'avez rien demandé, ignorez ce message.`);
  if (!envoye && MODE_DEMO) return { ok: true, lienDemo: `/api/connexion?t=${t}` };
  if (!envoye) return { erreur: 'L\u2019envoi des emails n\u2019est pas encore configuré. Prévenez l\u2019administrateur.' };
  return { ok: true };
}

export async function validerJeton(t: string) {
  const email = await consommerJeton(t);
  if (!email) return false;
  const u = await utilisateurParEmail(email);
  if (!u) return false;
  await ouvrirSession(u.id);
  return u.role;
}

export async function deconnexion() {
  await fermerSession();
  redirect('/');
}
