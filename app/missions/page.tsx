import Link from 'next/link';
import Entete from '@/components/Entete';
import { listerDemandes } from '@/lib/db';
import { utilisateurCourant } from '@/lib/auth';
import { prendreMission, envoyerTravail } from '@/app/actions';
import { delai, joursAvant, dateFr } from '@/lib/texte';
import type { Demande } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Missions · Creative Hub' };

const ICONES: Record<string, string> = { Flyer: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4', Vidéo: 'M4 6h16v12H4zM10 9l5 3-5 3z', Affiche: 'M5 3h14v18H5zM8 15l3-3 2 2 3-4M9 8h.01', Autre: 'M12 5v14M5 12h14' };
const FOND: Record<string, [string, string, string]> = { Flyer: ['var(--vert)', 'var(--vert-clair)', '24px'], Vidéo: ['var(--encre)', 'var(--vert)', '50%'], Affiche: ['var(--teinte)', 'var(--carte)', '50% 0'], Autre: ['var(--encre)', 'var(--vert-clair)', '30%'] };
const FILTRES = [['Toutes', ''], ['Flyers', 'Flyer'], ['Vidéos', 'Vidéo'], ['Affiches', 'Affiche']];

export default async function Missions({ searchParams }: { searchParams: Promise<{ id?: string; f?: string }> }) {
  const { id, f = '' } = await searchParams;
  const [u, toutes] = await Promise.all([utilisateurCourant(), listerDemandes(['sans_creatif', 'en_cours', 'a_valider'])]);
  const libres = toutes.filter((d) => d.statut === 'sans_creatif' && (!f || d.type === f));
  const miennes = u ? toutes.filter((d) => d.creatifId === u.id) : [];
  const cur: Demande | undefined = toutes.find((d) => String(d.id) === id && (d.statut === 'sans_creatif' || d.creatifId === u?.id)) || libres[0] || miennes[0];
  const correction = cur?.historique.slice().reverse().find((h) => h.texte.startsWith('Correction demandée'));
  return (
    <>
      <Entete actif="missions" />
      <main className="conteneur pile" style={{ gap: 26 }}>
        <div className="rangee" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div className="pile entre" style={{ gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(40px, 6vw, 56px)', lineHeight: 0.98 }}>{u ? `Bonjour ${u.nom.split(' ')[0] || ''}` : 'Les missions'}</h1>
            <p className="aide" style={{ margin: 0, fontSize: 18 }}>{libres.length ? `${libres.length} demande${libres.length > 1 ? 's attendent' : ' attend'} un créatif. Choisissez celle qui vous convient.` : 'Aucune mission en attente pour le moment. Revenez bientôt !'}</p>
          </div>
          <nav className="nav" aria-label="Filtrer par type">
            {FILTRES.map(([l, v]) => <Link key={l} href={v ? `/missions?f=${encodeURIComponent(v)}` : '/missions'} aria-current={f === v ? 'page' : undefined}>{l}</Link>)}
          </nav>
        </div>

        {miennes.length > 0 && (
          <section className="pile" style={{ gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Mes missions en cours</h2>
            <div className="rangee" style={{ gap: 10 }}>
              {miennes.map((d) => <Link key={d.id} href={`/missions?id=${d.id}`} className="btn btn-clair btn-petit" style={{ outline: cur?.id === d.id ? '2px solid var(--vert)' : undefined }}>{d.type} · {d.evenement} {d.statut === 'a_valider' ? '· en contrôle' : ''}</Link>)}
            </div>
          </section>
        )}

        <div className="rangee" style={{ gap: 26, alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 420px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 16 }}>
            {libres.map((d, i) => {
              const [bg, acc, forme] = FOND[d.type] || FOND.Autre, j = joursAvant(d.dateEvenement), sel = cur?.id === d.id;
              return (
                <Link key={d.id} href={`/missions?id=${d.id}${f ? `&f=${encodeURIComponent(f)}` : ''}`} scroll={false} className="carte souleve entre pile" style={{ ['--i' as string]: i, padding: 0, overflow: 'hidden', textDecoration: 'none', color: 'var(--encre)', outline: sel ? '3px solid var(--vert)' : undefined }}>
                  <span style={{ position: 'relative', height: 140, background: bg, display: 'flex', alignItems: 'flex-end', padding: 14, overflow: 'hidden' }}>
                    <span aria-hidden="true" style={{ position: 'absolute', right: -24, top: -24, width: 100, height: 100, borderRadius: forme, background: acc }} />
                    <span style={{ position: 'relative', padding: '6px 10px', borderRadius: 999, background: 'var(--carte)', color: j !== null && j <= 3 ? 'var(--vert-fonce)' : 'var(--encre)', fontSize: 13, fontWeight: 800 }}>{delai(d.dateEvenement)}</span>
                  </span>
                  <span className="pile" style={{ padding: '14px 16px 18px', gap: 4 }}><span className="surtitre" style={{ fontSize: 12 }}>{d.type}</span><strong style={{ fontSize: 17, lineHeight: 1.25 }}>{d.evenement}</strong><span className="petit">{d.eglise}{d.pays ? `, ${d.pays}` : ''}</span></span>
                </Link>
              );
            })}
          </div>

          {cur && (
            <div key={cur.id} className="carte entre pile" style={{ flex: '1 1 440px', minWidth: 0, padding: 30, gap: 20, borderRadius: 32 }}>
              <div className="pile" style={{ gap: 10 }}>
                <span style={{ alignSelf: 'flex-start', padding: '7px 12px', borderRadius: 999, background: 'var(--teinte)', color: 'var(--vert-fonce)', fontSize: 13, fontWeight: 800 }}>{cur.type}{cur.dateEvenement ? ` · pour le ${dateFr(cur.dateEvenement)}` : ''}</span>
                <h2 style={{ margin: 0, fontSize: 36, lineHeight: 1.02 }}>{cur.evenement}</h2>
              </div>
              <div className="pile" style={{ gap: 6 }}><h3 style={{ margin: 0, fontSize: 15, fontFamily: 'inherit', letterSpacing: 0 }}>Ce qui est demandé</h3><p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: '#33383D', whiteSpace: 'pre-wrap' }}>{cur.texte || 'Pas de texte fourni. Posez la question au coordinateur.'}</p></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, padding: 16, borderRadius: 18, background: 'var(--fond)' }}>
                {[['Église', `${cur.eglise}${cur.pays ? `, ${cur.pays}` : ''}`], ['Langue', cur.langue], ['Utilisation', cur.usage || 'Non précisé']].map(([k, v]) => <div key={k} className="pile" style={{ gap: 2 }}><span className="petit" style={{ fontSize: 13 }}>{k}</span><strong style={{ fontSize: 15 }}>{v}</strong></div>)}
              </div>
              {(cur.fichiers.length > 0 || cur.lien) && (
                <div className="rangee" style={{ gap: 8 }}>
                  {cur.fichiers.map((fi) => <a key={fi.url} href={fi.url} target="_blank" rel="noopener" style={{ padding: '10px 14px', borderRadius: 14, background: 'var(--fond)', fontSize: 14, fontWeight: 700 }}>{fi.nom}</a>)}
                  {cur.lien && <a href={cur.lien} target="_blank" rel="noopener noreferrer" style={{ padding: '10px 14px', borderRadius: 14, background: 'var(--fond)', fontSize: 14, fontWeight: 700 }}>Lien fourni</a>}
                </div>
              )}
              {cur.statut === 'sans_creatif' && (u ? (
                <form action={prendreMission.bind(null, cur.id)} className="pile" style={{ gap: 10 }}>
                  <button className="btn btn-vert" style={{ alignSelf: 'flex-start' }}>Je prends cette mission</button>
                  <span className="petit">En acceptant, vous vous engagez à livrer à temps. En cas d&apos;empêchement, prévenez le coordinateur.</span>
                </form>
              ) : (
                <div className="pile" style={{ gap: 10 }}>
                  <Link href="/connexion" className="btn btn-vert" style={{ alignSelf: 'flex-start' }}>Se connecter pour prendre la mission</Link>
                  <span className="petit">Un lien de connexion vous est envoyé par email, sans mot de passe.</span>
                </div>
              ))}
              {cur.creatifId === u?.id && cur.statut === 'en_cours' && (
                <form action={envoyerTravail.bind(null, cur.id)} className="pile" style={{ gap: 12, padding: 22, borderRadius: 24, background: 'var(--encre)', color: '#fff' }}>
                  <strong className="titre" style={{ fontSize: 22 }}>{correction ? 'Correction demandée' : 'Cette mission est à vous'}</strong>
                  <span style={{ fontSize: 15, color: '#C9CDD1' }}>{correction ? correction.texte.replace('Correction demandée : ', '') : 'Déposez votre travail quand il est prêt.'}</span>
                  <input type="file" name="fichier" accept="image/*,.pdf,video/mp4" style={{ color: '#fff' }} aria-label="Fichier final" />
                  <input className="saisie" name="lien" placeholder="Ou un lien (Drive, WeTransfer…) pour les gros fichiers" style={{ height: 52, fontSize: 15, color: 'var(--encre)' }} />
                  <button className="btn btn-vert btn-petit" style={{ alignSelf: 'flex-start' }}>Envoyer pour validation</button>
                </form>
              )}
              {cur.creatifId === u?.id && cur.statut === 'a_valider' && <p className="pile" style={{ margin: 0, padding: 16, borderRadius: 18, background: 'var(--teinte)', color: 'var(--vert-fonce)', fontWeight: 700 }}>Version {cur.version} envoyée. Le coordinateur la contrôle, vous serez prévenu.</p>}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
