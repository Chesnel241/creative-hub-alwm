import Link from 'next/link';

export default function Introuvable() {
  return (
    <main className="conteneur pile" style={{ maxWidth: 560, gap: 16, paddingTop: 80 }}>
      <h1 style={{ margin: 0, fontSize: 44 }}>Page introuvable</h1>
      <p className="aide" style={{ fontSize: 17 }}>Le lien est peut-être incomplet. Vous pouvez retrouver votre demande avec votre nom depuis l&apos;accueil.</p>
      <Link href="/" className="btn btn-vert" style={{ alignSelf: 'flex-start' }}>Retour à l&apos;accueil</Link>
    </main>
  );
}
