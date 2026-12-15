import Link from 'next/link';
import { Logo } from '@/components/Entete';
import Formulaire from '@/components/Formulaire';

export const metadata = { title: 'Faire une demande · Creative Hub' };

export default async function Demande({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <>
      <header className="entete">
        <Logo />
        <Link href="/" className="btn btn-clair btn-petit">Quitter sans envoyer</Link>
      </header>
      <main className="conteneur" style={{ maxWidth: 1140, paddingTop: 12 }}><Formulaire typeInitial={type} /></main>
    </>
  );
}
