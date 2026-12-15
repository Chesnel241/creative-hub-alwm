import Link from 'next/link';
import { Logo } from '@/components/Entete';
import FormConnexion from '@/components/FormConnexion';

export const metadata = { title: 'Connexion · Creative Hub' };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ expire?: string; refus?: string }> }) {
  const { expire, refus } = await searchParams;
  return (
    <>
      <header className="entete"><Logo /><Link href="/" className="btn btn-clair btn-petit">Accueil</Link></header>
      <main className="conteneur pile" style={{ maxWidth: 560, gap: 18, paddingTop: 30 }}>
        <span className="surtitre entre">Créatifs et coordinateurs</span>
        <h1 className="entre" style={{ ['--i' as string]: 1, margin: 0, fontSize: 'clamp(38px, 6vw, 52px)', lineHeight: 1 }}>Se connecter sans mot de passe</h1>
        <p className="aide entre" style={{ ['--i' as string]: 2, margin: 0, fontSize: 17 }}>Indiquez votre email : nous vous envoyons un lien. Cliquez dessus et vous êtes connecté.</p>
        {expire && <p className="erreur" style={{ margin: 0 }}>Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.</p>}
        {refus && <p className="erreur" style={{ margin: 0 }}>Cet espace est réservé aux coordinateurs.</p>}
        <FormConnexion />
        <p className="petit">Vous voulez seulement demander un flyer ou une vidéo ? <Link href="/demande">Pas besoin de compte.</Link></p>
      </main>
    </>
  );
}
