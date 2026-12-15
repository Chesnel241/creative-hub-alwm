import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Logo } from '@/components/Entete';
import Suivi from '@/components/Suivi';
import { demandeParToken } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Envoyee({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const d = t ? await demandeParToken(t) : null;
  if (!d) notFound();
  const canal = d.contactMode === 'email' ? 'par email' : 'sur WhatsApp';
  return (
    <>
      <header className="entete"><Logo /><Link href="/" className="btn btn-clair btn-petit">Retour à l&apos;accueil</Link></header>
      <main className="conteneur rangee" style={{ maxWidth: 1080, gap: 32, alignItems: 'flex-start' }}>
        <div className="pile" style={{ flex: '999 1 520px', minWidth: 0, gap: 24 }}>
          <div className="pile" style={{ gap: 14 }}>
            <span className="succes" style={{ width: 72, height: 72, borderRadius: 24, background: 'var(--vert)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 32px rgba(31,111,102,.3)' }}>
              <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
            </span>
            <h1 className="entre" style={{ margin: 0, fontSize: 'clamp(40px, 6vw, 60px)', lineHeight: 1 }}>C&apos;est envoyé.<br /><span style={{ color: 'var(--vert)' }}>Merci !</span></h1>
            <p className="aide entre" style={{ ['--i' as string]: 1, margin: 0, fontSize: 18 }}>Vous n&apos;avez plus rien à faire : nous vous écrirons {canal} à chaque étape importante.</p>
          </div>
          <div className="carte pile" style={{ padding: 26, gap: 20 }}>
            <div className="pile" style={{ gap: 2 }}><strong style={{ fontSize: 19 }}>{d.type} · {d.evenement}</strong><span className="petit">Gardez le lien de suivi reçu {canal}, ou retrouvez la demande avec votre nom sur l&apos;accueil.</span></div>
            <Suivi d={d} />
          </div>
          <div className="rangee" style={{ gap: 10 }}>
            <Link href={`/suivi/${d.token}`} className="btn btn-noir">Voir le suivi</Link>
            <Link href="/demande" className="btn btn-clair">Faire une autre demande</Link>
          </div>
        </div>
      </main>
    </>
  );
}
