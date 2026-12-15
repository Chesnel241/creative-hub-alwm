import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/Entete';
import Suivi from '@/components/Suivi';
import { demandeParToken } from '@/lib/db';
import { ajouterInfo } from '@/app/actions';
import { LIBELLE_STATUT } from '@/lib/types';
import { dateFr } from '@/lib/texte';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Suivi de ma demande · Creative Hub', robots: { index: false } };

export default async function PageSuivi({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = await demandeParToken(token);
  if (!d) notFound();
  const ajout = ajouterInfo.bind(null, token);
  return (
    <>
      <header className="entete"><Logo /><Link href="/" className="btn btn-clair btn-petit">Accueil</Link></header>
      <main className="conteneur rangee" style={{ maxWidth: 1080, gap: 28, alignItems: 'flex-start' }}>
        <div className="pile" style={{ flex: '999 1 520px', minWidth: 0, gap: 20 }}>
          <span className="surtitre">Suivi de votre demande</span>
          <h1 style={{ margin: 0, fontSize: 'clamp(34px, 5vw, 48px)', lineHeight: 1.02 }}>{d.type} · {d.evenement}</h1>
          <span style={{ alignSelf: 'flex-start', padding: '8px 14px', borderRadius: 999, background: 'var(--teinte)', color: 'var(--vert-fonce)', fontWeight: 800, fontSize: 14 }}>{LIBELLE_STATUT[d.statut]}</span>
          {d.statut === 'livree' && d.livrable && (
            <a href={d.livrable.url} target="_blank" rel="noopener" className="btn btn-vert entre" style={{ alignSelf: 'flex-start' }}>Télécharger le fichier final</a>
          )}
          <div className="carte" style={{ padding: 26 }}><Suivi d={d} /></div>
        </div>
        <aside className="pile" style={{ flex: '1 1 320px', minWidth: 0, gap: 14 }}>
          <div className="carte pile" style={{ padding: 22, gap: 8 }}>
            <strong>Votre demande</strong>
            <span className="petit">Pour le {dateFr(d.dateEvenement) || 'date non précisée'} · {d.langue}</span>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 15, lineHeight: 1.55 }}>{d.texte || 'Aucun texte indiqué.'}</p>
          </div>
          <form action={ajout} className="carte pile" style={{ padding: 22, gap: 10 }}>
            <label className="champ" style={{ fontSize: 16 }}>Ajouter une information<span className="aide" style={{ fontSize: 14 }}>Un oubli, une correction ? Écrivez-le ici.</span>
              <textarea className="saisie" name="info" rows={3} maxLength={2000} style={{ fontSize: 15 }} /></label>
            <button className="btn btn-noir btn-petit" type="submit" style={{ alignSelf: 'flex-start' }}>Envoyer l&apos;information</button>
          </form>
        </aside>
      </main>
    </>
  );
}
