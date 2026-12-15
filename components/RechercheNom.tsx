'use client';
import { useState, useTransition } from 'react';
import { rechercher } from '@/app/actions';
import { LIBELLE_STATUT, type Statut } from '@/lib/types';

type R = { initiale: string; type: string; evenement: string; pays: string; statut: Statut; creeLe: string; id: number };

export default function RechercheNom() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<R[] | null>(null);
  const [enCours, start] = useTransition();
  const lancer = (e: React.FormEvent) => { e.preventDefault(); start(async () => setRes(await rechercher(q))); };
  return (
    <form onSubmit={lancer} className="pile" style={{ gap: 10, maxWidth: 560 }}>
      <label htmlFor="suivi" style={{ fontSize: 15, fontWeight: 800 }}>Déjà fait une demande ? Retrouve-la avec ton nom</label>
      <div className="rangee carte" style={{ gap: 8, padding: '6px 6px 6px 18px', borderRadius: 999, flexWrap: 'nowrap' }}>
        <input id="suivi" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex : marie ndong, gabon" autoComplete="name" style={{ flex: 1, minWidth: 0, height: 46, border: 0, background: 'transparent', fontSize: 16, outline: 'none' }} />
        <button className="btn btn-noir btn-petit" disabled={enCours || q.trim().length < 2}>{enCours ? 'Recherche…' : 'Retrouver'}</button>
      </div>
      <span className="petit" style={{ fontSize: 13 }}>Nom, prénom, dans n&apos;importe quel ordre. Majuscules et accents ne comptent pas. Ajoute ton pays si besoin.</span>
      {res && (
        <div className="pile" style={{ gap: 8 }} aria-live="polite">
          {res.length === 0 && <p className="carte entre" style={{ margin: 0, padding: '14px 18px', borderRadius: 18, fontSize: 14 }}>Aucune demande trouvée avec ce nom. Vérifie l&apos;orthographe ou écris à un coordinateur.</p>}
          {res.map((r, i) => (
            <div key={r.id} className="carte entre rangee" style={{ ['--i' as string]: i, justifyContent: 'space-between', gap: 12, padding: '14px 18px', borderRadius: 18, flexWrap: 'nowrap' }}>
              <span className="pile" style={{ gap: 2 }}><strong style={{ fontSize: 15 }}>{r.type} · {r.evenement}</strong><span className="petit" style={{ fontSize: 13 }}>{r.initiale} · {r.pays} · envoyée le {new Date(r.creeLe).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</span></span>
              <span style={{ padding: '6px 12px', borderRadius: 999, background: 'var(--teinte)', color: 'var(--vert-fonce)', fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap' }}>{LIBELLE_STATUT[r.statut]}</span>
            </div>
          ))}
          {res.length > 0 && <span className="petit" style={{ fontSize: 13 }}>Pour voir le détail, ouvre le lien reçu par WhatsApp ou par email.</span>}
        </div>
      )}
    </form>
  );
}
