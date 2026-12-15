import type { Demande, Statut } from '@/lib/types';
import { dateFr } from '@/lib/texte';

const ETAPES: { s: Statut[]; t: string; d: string }[] = [
  { s: [], t: 'Demande envoyée', d: 'Bien reçue' },
  { s: ['a_verifier'], t: 'Vérification', d: 'Un coordinateur relit votre demande' },
  { s: ['sans_creatif'], t: 'Prise en charge', d: 'Un créatif accepte de la réaliser' },
  { s: ['en_cours'], t: 'Réalisation', d: 'Le créatif prépare votre support' },
  { s: ['a_valider'], t: 'Contrôle', d: 'Le coordinateur vérifie le résultat' },
  { s: ['livree'], t: 'Livraison', d: 'Vous recevez le fichier final' }
];

export default function Suivi({ d }: { d: Demande }) {
  const cur = d.statut === 'livree' ? 6 : Math.max(1, ETAPES.findIndex((e) => e.s.includes(d.statut)));
  return (
    <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
      {ETAPES.map((e, i) => {
        const n = i, fait = n < cur, actuel = n === cur;
        return (
          <li key={e.t} className="entre" style={{ ['--i' as string]: i, display: 'flex', gap: 14, paddingBottom: 14 }}>
            <span className={actuel ? 'pulse' : undefined} style={{ width: 28, height: 28, flex: 'none', borderRadius: '50%', background: fait ? 'var(--encre)' : actuel ? 'var(--vert)' : 'transparent', border: `2px solid ${fait ? 'var(--encre)' : actuel ? 'var(--vert)' : '#CFC4B1'}`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>{fait ? '✓' : ''}</span>
            <div className="pile" style={{ gap: 2 }}>
              <strong style={{ fontSize: 16, color: n > cur ? '#8E8A80' : 'var(--encre)' }}>{e.t}</strong>
              <span className="petit">{i === 0 ? `Le ${dateFr(d.creeLe)}` : e.d}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
