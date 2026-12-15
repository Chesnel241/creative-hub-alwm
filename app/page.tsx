import Link from 'next/link';
import Entete from '@/components/Entete';
import RechercheNom from '@/components/RechercheNom';
import PremiereVisite from '@/components/PremiereVisite';
import { compterMissionsEnAttente } from '@/lib/db';

export const dynamic = 'force-dynamic';

const choix = [['Un flyer', 'Flyer'], ['Une affiche', 'Affiche'], ['Une vidéo', 'Vidéo'], ['Je ne sais pas encore', 'Autre']];

export default async function Accueil() {
  const n = await compterMissionsEnAttente();
  return (
    <>
      <PremiereVisite />
      <Entete actif="accueil" />
      <main className="conteneur pile" style={{ gap: 44, overflow: 'hidden' }}>
        <section className="rangee" style={{ gap: 32, alignItems: 'center' }}>
          <div className="pile" style={{ flex: '999 1 520px', minWidth: 0, gap: 22 }}>
            {n > 0 && (
              <Link href="/missions" className="rangee entre" style={{ alignSelf: 'flex-start', gap: 10, padding: '8px 16px 8px 10px', borderRadius: 999, background: 'var(--encre)', color: '#fff', textDecoration: 'none', fontSize: 14, fontWeight: 700 }}>
                <span className="pastille pulse" style={{ minWidth: 30, height: 30, fontSize: 15 }}>{n}</span>
                {n > 1 ? 'missions en attente' : 'mission en attente'} d&apos;un créatif →
              </Link>
            )}
            <h1 className="entre" style={{ ['--i' as string]: 1, margin: 0, fontSize: 'clamp(44px, 7vw, 72px)', lineHeight: 0.98, fontWeight: 800 }}>
              Que veux-tu qu&apos;on te <span style={{ color: 'var(--vert)' }}>réalise&nbsp;?</span>
            </h1>
            <div className="rangee entre" style={{ ['--i' as string]: 2, gap: 10 }}>
              {choix.map(([l, t], i) => (
                <Link key={t} href={`/demande?type=${encodeURIComponent(t)}`} className={`btn ${i === 0 ? 'btn-vert' : 'btn-clair'}`} style={{ height: 54, fontSize: 16 }}>{l}</Link>
              ))}
            </div>
            <div className="entre" style={{ ['--i' as string]: 3 }}><RechercheNom /></div>
          </div>
          <div aria-hidden="true" className="masque-mobile" style={{ flex: '1 1 340px', position: 'relative', height: 420, minWidth: 300 }}>
            <div className="flotte" style={{ ['--r' as string]: '-7deg', position: 'absolute', left: 10, top: 40, width: 200, height: 270, borderRadius: 22, background: 'var(--vert)', padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 24px 50px rgba(31,111,102,.3)' }}>
              <span style={{ width: 54, height: 54, borderRadius: '50%', background: 'var(--vert-clair)' }} />
              <span className="titre" style={{ fontSize: 26, lineHeight: 1, fontWeight: 800, color: '#fff' }}>Culte de réjouissance</span>
            </div>
            <div className="flotte" style={{ ['--r' as string]: '6deg', animationDelay: '-2s', position: 'absolute', right: 0, top: 0, width: 180, height: 230, borderRadius: 22, background: 'var(--carte)', padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: 'var(--ombre-haute)' }}>
              <span style={{ height: 90, borderRadius: 14, background: 'var(--teinte)' }} />
              <span className="titre" style={{ fontSize: 21, lineHeight: 1, fontWeight: 800 }}>Veillée de prière</span>
            </div>
            <div className="flotte" style={{ ['--r' as string]: '-3deg', animationDelay: '-3.5s', position: 'absolute', right: 30, bottom: 10, width: 220, height: 130, borderRadius: 22, background: 'var(--encre)', padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ width: 52, height: 52, flex: 'none', borderRadius: '50%', background: 'var(--vert)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg></span>
              <span className="titre" style={{ fontSize: 18, lineHeight: 1.05, fontWeight: 800, color: '#fff' }}>Teaser convention</span>
            </div>
            <span className="flotte" style={{ animationDelay: '-1s', position: 'absolute', left: 0, bottom: 40, width: 70, height: 70, borderRadius: '50%', border: '10px solid var(--vert-clair)' }} />
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
          {[
            { href: '/demande', fonce: true, sur: 'Églises et responsables', t: "J'ai besoin d'un support", s: 'Aucun compte à créer, 3 étapes, environ 2 minutes.', cta: 'Faire une demande →' },
            { href: '/missions', sur: 'Graphistes et monteurs', t: 'Je souhaite aider', s: n > 0 ? `${n} demande${n > 1 ? 's' : ''} attend${n > 1 ? 'ent' : ''} un créatif.` : 'Aucune mission en attente pour le moment.', cta: 'Voir les missions →' },
            { href: '/coordination', sur: 'Coordinateurs', t: 'Je coordonne', s: 'Vérifier, attribuer et valider en un coup d’œil.', cta: 'Ouvrir le tableau de suivi →' }
          ].map((c, i) => (
            <Link key={c.href} href={c.href} className="carte souleve entre pile" style={{ ['--i' as string]: 4 + i, textDecoration: 'none', color: c.fonce ? '#fff' : 'var(--encre)', background: c.fonce ? 'var(--encre)' : undefined, borderRadius: 30, padding: 30, minHeight: 230, gap: 10, position: 'relative', overflow: 'hidden' }}>
              <span aria-hidden="true" style={{ position: 'absolute', right: -30, top: -30, width: 130, height: 130, borderRadius: i === 1 ? 34 : '50%', transform: i === 1 ? 'rotate(20deg)' : undefined, background: c.fonce ? 'var(--vert)' : i === 2 ? 'transparent' : 'var(--teinte)', border: i === 2 ? '16px solid var(--teinte)' : undefined }} />
              <span className="surtitre" style={{ color: c.fonce ? 'var(--vert-clair)' : undefined, position: 'relative' }}>{c.sur}</span>
              <strong className="titre" style={{ marginTop: 'auto', fontSize: 30, lineHeight: 1.05 }}>{c.t}</strong>
              <span style={{ fontSize: 16, color: c.fonce ? '#C9CDD1' : 'var(--gris)' }}>{c.s}</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: c.fonce ? '#fff' : 'var(--vert)' }}>{c.cta}</span>
            </Link>
          ))}
        </section>

        <section className="rangee" style={{ justifyContent: 'space-between', gap: 16, padding: '22px 26px', borderRadius: 26, background: 'var(--teinte)' }}>
          <div className="pile" style={{ gap: 4 }}><strong style={{ fontSize: 18, color: 'var(--vert-fonce)' }}>Pas à l&apos;aise avec Internet ?</strong><span style={{ fontSize: 16, color: '#2D4A45' }}>Envoie simplement un message ou un vocal : un coordinateur remplit la demande avec toi.</span></div>
          <Link href="/aide" className="btn btn-vert btn-petit">Contacter un coordinateur</Link>
        </section>
      </main>
    </>
  );
}
