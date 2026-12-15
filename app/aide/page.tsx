import Link from 'next/link';
import { Logo } from '@/components/Entete';
import { lienWhatsApp } from '@/lib/notifier';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Aide · Creative Hub' };

export default function Aide() {
  const wa = process.env.SUPPORT_WHATSAPP, mail = process.env.SUPPORT_EMAIL;
  return (
    <>
      <header className="entete"><Logo /><Link href="/" className="btn btn-clair btn-petit">Accueil</Link></header>
      <main className="conteneur pile" style={{ maxWidth: 640, gap: 18, paddingTop: 30 }}>
        <h1 className="entre" style={{ margin: 0, fontSize: 'clamp(38px, 6vw, 52px)', lineHeight: 1 }}>On fait la demande avec toi</h1>
        <p className="aide entre" style={{ ['--i' as string]: 1, margin: 0, fontSize: 18 }}>Envoie un message ou un vocal avec : ce que tu veux (flyer, affiche, vidéo), l&apos;événement, la date et le texte. Un coordinateur s&apos;occupe du reste.</p>
        <div className="rangee entre" style={{ ['--i' as string]: 2, gap: 10 }}>
          {wa && <a className="btn btn-vert" href={lienWhatsApp(wa, 'Bonjour, je voudrais faire une demande sur Creative Hub.')} target="_blank" rel="noopener">Écrire sur WhatsApp</a>}
          {mail && <a className="btn btn-clair" href={`mailto:${mail}`}>Écrire un email</a>}
          {!wa && !mail && <p className="petit">Le contact de la coordination sera bientôt affiché ici.</p>}
        </div>
      </main>
    </>
  );
}
