import Link from 'next/link';
import Entete from '@/components/Entete';
import { listerDemandes, MODE_DEMO } from '@/lib/db';
import { utilisateurCourant } from '@/lib/auth';
import { verifierDemande, validerTravail, demanderCorrection, annulerDemande } from '@/app/actions';
import { lienWhatsApp } from '@/lib/notifier';
import { STATUTS } from '@/lib/types';
import { dateFr } from '@/lib/texte';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Coordination · Creative Hub' };

export default async function Coordination() {
  const u = await utilisateurCourant();
  if (!u || u.role !== 'coordinateur') {
    return (
      <>
        <Entete actif="coordination" />
        <main className="conteneur pile" style={{ maxWidth: 640, gap: 16, paddingTop: 40 }}>
          <h1 style={{ margin: 0, fontSize: 40 }}>Espace coordination</h1>
          <p className="aide" style={{ fontSize: 17 }}>{u ? 'Votre compte n’a pas accès à la coordination. Demandez à un responsable de vous ajouter.' : 'Connectez-vous avec votre adresse de coordinateur pour suivre les demandes.'}</p>
          {!u && <Link href="/connexion" className="btn btn-vert" style={{ alignSelf: 'flex-start' }}>Se connecter</Link>}
        </main>
      </>
    );
  }
  const toutes = await listerDemandes();
  const nv = toutes.filter((d) => d.statut === 'a_valider').length, nn = toutes.filter((d) => d.statut === 'a_verifier').length;
  return (
    <>
      <Entete actif="coordination" />
      <main className="conteneur pile" style={{ maxWidth: 1400, gap: 22 }}>
        <div className="rangee" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div className="pile entre" style={{ gap: 6 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(36px, 5vw, 52px)', lineHeight: 1 }}>Suivi des demandes</h1>
            <p className="aide" style={{ margin: 0, fontSize: 17 }}>{nv + nn ? `${nv} travail${nv > 1 ? 'x' : ''} à valider et ${nn} nouvelle${nn > 1 ? 's' : ''} demande${nn > 1 ? 's' : ''} à vérifier.` : 'Tout est à jour.'}</p>
          </div>
          <Link href="/demande" className="btn btn-vert btn-petit">+ Saisir une demande pour quelqu&apos;un</Link>
        </div>
        {MODE_DEMO && <p className="petit" style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--teinte)' }}>Mode démonstration : la base de données n&apos;est pas encore branchée, les données sont temporaires.</p>}

        <div className="rangee" style={{ gap: 14, alignItems: 'flex-start', flexWrap: 'nowrap', overflowX: 'auto', paddingBottom: 10 }}>
          {STATUTS.map((c, ci) => {
            const cartes = toutes.filter((d) => d.statut === c.id), fort = c.id === 'a_valider';
            return (
              <section key={c.id} className="pile" style={{ flex: '1 0 248px', minWidth: 248, gap: 10, padding: 12, borderRadius: 22, background: fort ? 'var(--teinte)' : '#EFE8DC' }}>
                <div className="rangee" style={{ justifyContent: 'space-between', padding: '4px 6px', flexWrap: 'nowrap' }}>
                  <div className="pile"><h2 style={{ margin: 0, fontSize: 15, fontFamily: 'inherit', letterSpacing: 0 }}>{c.titre}</h2><span className="petit" style={{ fontSize: 12 }}>{c.aide}</span></div>
                  <span className="pastille" style={{ background: fort ? 'var(--vert)' : 'var(--encre)', minWidth: 28, height: 28, fontSize: 13 }}>{cartes.length}</span>
                </div>
                {cartes.map((d, i) => (
                  <article key={d.id} className="carte souleve entre pile" style={{ ['--i' as string]: ci + i, padding: 14, gap: 8, borderRadius: 16 }}>
                    <span className="surtitre" style={{ fontSize: 11, color: 'var(--gris)' }}>{d.type}</span>
                    <strong style={{ fontSize: 15, lineHeight: 1.3 }}>{d.evenement}</strong>
                    <span className="petit" style={{ fontSize: 13 }}>{d.nom} · {d.eglise}{d.pays ? `, ${d.pays}` : ''}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--vert-fonce)' }}>{d.dateEvenement ? `Pour le ${dateFr(d.dateEvenement)}` : 'Sans date'}{d.creatifNom ? ` · ${d.creatifNom}` : ''}</span>
                    <details>
                      <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 700, color: 'var(--gris)' }}>Détails et contact</summary>
                      <p style={{ margin: '8px 0', fontSize: 13, whiteSpace: 'pre-wrap' }}>{d.texte || 'Pas de texte.'}</p>
                      {d.contactMode === 'whatsapp'
                        ? <a href={lienWhatsApp(d.contact, `Bonjour ${d.nom.split(' ')[0]}, c'est la coordination Creative Hub au sujet de votre demande « ${d.evenement} ».`)} target="_blank" rel="noopener" style={{ fontSize: 13, fontWeight: 700 }}>Écrire sur WhatsApp ({d.contact})</a>
                        : <a href={`mailto:${d.contact}`} style={{ fontSize: 13, fontWeight: 700 }}>{d.contact}</a>}
                    </details>
                    {c.id === 'a_verifier' && (
                      <div className="rangee" style={{ gap: 6 }}>
                        <form action={verifierDemande.bind(null, d.id)} style={{ flex: 1 }}><button className="btn btn-noir btn-petit" style={{ width: '100%' }}>Vérifier et publier</button></form>
                        <form action={annulerDemande.bind(null, d.id)}><button className="btn btn-lien btn-petit" style={{ height: 44 }}>Annuler</button></form>
                      </div>
                    )}
                    {c.id === 'a_valider' && d.livrable && (
                      <div className="pile" style={{ gap: 8 }}>
                        <a href={d.livrable.url} target="_blank" rel="noopener" className="btn btn-clair btn-petit">Voir la version {d.version}</a>
                        <form action={validerTravail.bind(null, d.id)}><button className="btn btn-vert btn-petit" style={{ width: '100%' }}>Valider et envoyer</button></form>
                        <details><summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>Demander une correction</summary>
                          <form action={demanderCorrection.bind(null, d.id)} className="pile" style={{ gap: 8, marginTop: 8 }}>
                            <textarea className="saisie" name="note" rows={3} placeholder="Ex : l'heure est 10h et non 9h" style={{ fontSize: 14 }} />
                            <button className="btn btn-noir btn-petit">Envoyer au créatif</button>
                          </form>
                        </details>
                      </div>
                    )}
                  </article>
                ))}
                {cartes.length === 0 && <p className="petit" style={{ margin: 0, padding: '14px 8px', textAlign: 'center' }}>Aucune demande à cette étape.</p>}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}
