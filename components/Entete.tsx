import Link from 'next/link';
import { compterMissionsEnAttente } from '@/lib/db';
import { utilisateurCourant } from '@/lib/auth';
import { deconnexion } from '@/app/actions';

export function Logo() {
  return (
    <Link href="/" className="logo">
      <span className="logo-carre"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9ED3C8" strokeWidth="2.4" strokeLinecap="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></svg></span>
      <span className="pile"><strong className="titre" style={{ fontSize: 20, lineHeight: 1 }}>Creative Hub</strong><span style={{ fontSize: 12, color: 'var(--gris2)', fontWeight: 600 }}>Africa Life Word Mission</span></span>
    </Link>
  );
}

export default async function Entete({ actif }: { actif?: 'accueil' | 'missions' | 'coordination' }) {
  const [n, u] = await Promise.all([compterMissionsEnAttente(), utilisateurCourant()]);
  return (
    <header className="entete">
      <Logo />
      <nav className="nav" aria-label="Navigation principale">
        <Link href="/" aria-current={actif === 'accueil' ? 'page' : undefined}>Accueil</Link>
        <Link href="/missions" aria-current={actif === 'missions' ? 'page' : undefined}>Missions{n > 0 && <span className="pastille" aria-label={`${n} missions en attente`}>{n}</span>}</Link>
        <Link href="/coordination" aria-current={actif === 'coordination' ? 'page' : undefined}>Coordination</Link>
      </nav>
      {u ? (
        <form action={deconnexion} className="rangee" style={{ gap: 10 }}>
          <span className="petit masque-mobile">{u.nom || u.email}</span>
          <button className="btn btn-clair btn-petit" type="submit">Se déconnecter</button>
        </form>
      ) : (
        <Link href="/connexion" className="btn btn-clair btn-petit">Se connecter</Link>
      )}
    </header>
  );
}
