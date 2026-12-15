'use client';
import { useActionState, useRef, useState } from 'react';
import { envoyerDemande } from '@/app/actions';
import { EGLISES } from '@/lib/types';

const TYPES = [
  { id: 'Flyer', label: 'Un flyer', sub: 'Pour WhatsApp ou à imprimer', forme: '24px', fond: 'var(--vert)' },
  { id: 'Affiche', label: 'Une affiche', sub: 'Grand format, à afficher', forme: '50% 0', fond: 'var(--encre)' },
  { id: 'Vidéo', label: 'Une vidéo', sub: 'Annonce, teaser ou récap', forme: '50%', fond: 'var(--vert)' },
  { id: 'Autre', label: 'Je ne sais pas', sub: 'Un coordinateur vous aide', forme: '30%', fond: 'var(--encre)' }
];
const NOMS = ['Votre besoin', 'Les détails', 'Vos coordonnées'];

export default function Formulaire({ typeInitial }: { typeInitial?: string }) {
  const [etat, action, envoi] = useActionState(envoyerDemande, {});
  const [etape, setEtape] = useState(1);
  const [type, setType] = useState(TYPES.find((t) => t.id === typeInitial)?.id || 'Flyer');
  const [usage, setUsage] = useState(0);
  const [contact, setContact] = useState<'whatsapp' | 'email'>('whatsapp');
  const [evenement, setEvenement] = useState('');
  const [manque, setManque] = useState('');
  const [nbFichiers, setNbFichiers] = useState(0);
  const haut = useRef<HTMLDivElement>(null);
  const t = TYPES.find((x) => x.id === type)!;
  const isVid = type === 'Vidéo';
  const U = isVid ? ['Réseaux sociaux', 'YouTube', 'Écran pendant le culte', 'Je ne sais pas'] : ['WhatsApp et réseaux', 'Impression', 'Les deux', 'Je ne sais pas'];
  const aller = (n: number) => {
    if (n > etape && etape === 1 && !evenement.trim()) { setManque('Indiquez le nom de l’événement pour continuer.'); return; }
    setManque(''); setEtape(n); haut.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const titre = type === 'Autre' ? 'Support à définir' : t.label.replace(/^Une? /, '').replace(/^./, (c) => c.toUpperCase());

  return (
    <form action={action} className="rangee" style={{ gap: 40, alignItems: 'flex-start' }}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="usage" value={U[usage]} />
      <input type="hidden" name="contactMode" value={contact} />
      <div ref={haut} className="pile" style={{ flex: '999 1 540px', minWidth: 0, gap: 26, scrollMarginTop: 20 }}>
        <div className="pile" style={{ gap: 10 }}>
          <div className="rangee" style={{ justifyContent: 'space-between', fontSize: 14, fontWeight: 700, color: 'var(--gris)' }}><span>Étape {etape} sur 3 · {NOMS[etape - 1]}</span><span>Environ 2 minutes</span></div>
          <div style={{ height: 6, borderRadius: 999, background: 'var(--ligne)', overflow: 'hidden' }}><div style={{ height: '100%', width: `${(etape / 3) * 100}%`, background: 'var(--vert)', transition: 'width var(--t3) var(--ease)' }} /></div>
        </div>

        <div>
          <div className="etape" style={{ display: etape === 1 ? 'flex' : 'none', flexDirection: 'column', gap: 22 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(36px, 5vw, 52px)', lineHeight: 1 }}>Que souhaitez-vous faire réaliser ?</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
              {TYPES.map((x) => (
                <button key={x.id} type="button" className="tuile" aria-pressed={type === x.id} onClick={() => { setType(x.id); setUsage(0); }}>
                  <span className="forme" style={{ borderRadius: x.forme }} />
                  <strong>{x.label}</strong><span className="sous">{x.sub}</span>
                </button>
              ))}
            </div>
            <label className="champ">Pour quel événement ?
              <span className="aide">Le nom tel que vous l&apos;annoncez. Par exemple : Culte de réjouissance, Convention annuelle, Veillée de prière.</span>
              <input className="saisie" name="evenement" value={evenement} onChange={(e) => setEvenement(e.target.value)} placeholder="Nom de l'événement" maxLength={160} />
            </label>
          </div>

          <div className="etape" style={{ display: etape === 2 ? 'flex' : 'none', flexDirection: 'column', gap: 22 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(36px, 5vw, 52px)', lineHeight: 1 }}>Quelques détails sur votre {type === 'Autre' ? 'support' : t.id.toLowerCase()}</h1>
            <div className="grille2">
              <label className="champ">Date de l&apos;événement<span className="aide">Nous fixons le délai à partir de cette date.</span><input className="saisie" type="date" name="date" /></label>
              <label className="champ">Langue du support<span className="aide">La langue du texte affiché.</span>
                <select className="saisie" name="langue"><option>Français</option><option>Anglais</option><option>Portugais</option><option>Swahili</option><option>Plusieurs langues</option></select></label>
            </div>
            <div className="pile" style={{ gap: 10 }}>
              <span style={{ fontWeight: 800, fontSize: 17 }}>{isVid ? 'Où sera-t-elle diffusée ?' : 'Comment sera-t-il utilisé ?'}</span>
              <div className="rangee" style={{ gap: 10 }}>{U.map((l, i) => <button key={l} type="button" className="pilule" aria-pressed={usage === i} onClick={() => setUsage(i)}>{l}</button>)}</div>
            </div>
            <label className="champ">Quelles informations doivent apparaître ?
              <span className="aide">Écrivez-les comme elles vous viennent, le créatif s&apos;occupe de la mise en page. Pensez au titre, à la date et l&apos;heure, au lieu, aux orateurs et à un contact.</span>
              <textarea className="saisie" name="texte" rows={5} maxLength={4000} placeholder="Ex : Grand culte de réjouissance, samedi 19 décembre à 15h, salle Jean Jaurès, Créteil. Orateur : Pasteur …" />
            </label>
            <div className="pile" style={{ gap: 8 }}>
              <label className="btn btn-clair" style={{ height: 'auto', minHeight: 80, border: '2px dashed #C9BFAE', boxShadow: 'none', background: 'transparent', flexDirection: 'column', gap: 2 }}>
                {nbFichiers ? `${nbFichiers} fichier${nbFichiers > 1 ? 's' : ''} ajouté${nbFichiers > 1 ? 's' : ''} ✓` : '+ Ajouter photos ou logos'} <span style={{ fontWeight: 500, color: 'var(--gris2)', fontSize: 14 }}>(facultatif · 4 Mo maximum par fichier)</span>
                <input type="file" name="fichiers" multiple accept="image/*,.pdf,.svg" onChange={(e) => setNbFichiers(e.target.files?.length || 0)} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
              </label>
              <input className="saisie" name="lien" placeholder="Ou collez un lien (Google Drive, WeTransfer…)" maxLength={500} style={{ height: 52, fontSize: 15 }} />
              <span className="aide" style={{ fontSize: 14 }}>Vous pourrez aussi les envoyer plus tard en répondant au message WhatsApp.</span>
            </div>
          </div>

          <div className="etape" style={{ display: etape === 3 ? 'flex' : 'none', flexDirection: 'column', gap: 22 }}>
            <div className="pile" style={{ gap: 8 }}><h1 style={{ margin: 0, fontSize: 'clamp(36px, 5vw, 52px)', lineHeight: 1 }}>Comment vous tenir informé ?</h1><p className="aide" style={{ margin: 0, fontSize: 17 }}>Vous recevrez un lien pour suivre votre demande. Aucun compte ni mot de passe.</p></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
              {([['whatsapp', 'WhatsApp', 'Recommandé : les messages arrivent sur votre téléphone'], ['email', 'Email', 'Les messages arrivent dans votre boîte mail']] as const).map(([id, l, s]) => (
                <button key={id} type="button" className="tuile" aria-pressed={contact === id} onClick={() => setContact(id)} style={{ minHeight: 96 }}><span className="forme" style={{ borderRadius: '50%', width: 60, height: 60 }} /><strong style={{ fontSize: 22 }}>{l}</strong><span className="sous" style={{ fontSize: 14 }}>{s}</span></button>
              ))}
            </div>
            {contact === 'whatsapp' ? (
              <label className="champ">Votre numéro WhatsApp<span className="aide">Choisissez votre pays, puis tapez votre numéro.</span>
                <div className="rangee" style={{ gap: 10, flexWrap: 'nowrap' }}>
                  <select className="saisie" name="indicatif" aria-label="Indicatif du pays" style={{ width: 'auto', fontWeight: 700 }}><option value="+241">Gabon +241</option><option value="+33">France +33</option><option value="+256">Ouganda +256</option><option value="+237">Cameroun +237</option><option value="+225">Côte d&apos;Ivoire +225</option><option value="+32">Belgique +32</option><option value="">Autre pays</option></select>
                  <input className="saisie" name="contact" inputMode="tel" autoComplete="tel-national" placeholder="Ex : 06 12 34 56" />
                </div></label>
            ) : (
              <label className="champ">Votre adresse email<input className="saisie" type="email" name="contact" autoComplete="email" placeholder="Ex : marie.ndong@gmail.com" /></label>
            )}
            <div className="grille2">
              <label className="champ">Votre nom et prénom<input className="saisie" name="nom" autoComplete="name" placeholder="Ex : Marie Ndong" maxLength={120} /></label>
              <label className="champ">Votre église<select className="saisie" name="eglise" defaultValue=""><option value="" disabled>Choisir dans la liste…</option>{EGLISES.map((p) => p.villes.map((v) => <option key={p.pays + v} value={`${p.pays} · ${v}`}>{p.pays} · {v}</option>))}<option value="Je ne trouve pas mon église">Je ne trouve pas mon église</option></select></label>
            </div>
          </div>
        </div>

        {(manque || etat?.erreur) && <p className="erreur" role="alert" key={manque || etat?.erreur} style={{ margin: 0 }}>{manque || etat?.erreur}</p>}
        <div className="rangee" style={{ justifyContent: 'space-between', gap: 12 }}>
          {etape > 1 ? <button type="button" className="btn btn-lien" onClick={() => aller(etape - 1)}>← Étape précédente</button> : <span />}
          {etape < 3 ? <button type="button" className="btn btn-noir" onClick={() => aller(etape + 1)}>Étape suivante →</button>
            : <button type="submit" className="btn btn-vert" disabled={envoi}>{envoi ? 'Envoi en cours…' : 'Envoyer ma demande'}</button>}
        </div>
        <p className="aide" style={{ margin: 0 }}>Vous bloquez sur une question ? <a href="/aide" style={{ fontWeight: 800 }}>Un coordinateur peut remplir la demande avec vous.</a></p>
      </div>

      <aside className="pile" style={{ flex: '1 1 300px', minWidth: 0, gap: 14 }}>
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 30, background: t.fond, color: '#fff', padding: 26, minHeight: 250, display: 'flex', flexDirection: 'column', gap: 8, boxShadow: '0 24px 50px rgba(30,35,40,.15)', transform: 'rotate(1.5deg)', transition: 'background var(--t3) var(--ease)' }}>
          <span aria-hidden="true" style={{ position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: t.forme, background: t.fond === 'var(--vert)' ? 'var(--vert-clair)' : 'var(--vert)', transition: 'border-radius var(--t3) var(--ease)' }} />
          <span style={{ alignSelf: 'flex-start', position: 'relative', padding: '6px 12px', borderRadius: 999, background: 'rgba(255,255,255,.2)', fontSize: 13, fontWeight: 800 }}>Aperçu de votre demande</span>
          <strong className="titre" style={{ marginTop: 'auto', fontSize: 32, lineHeight: 1 }}>{titre}</strong>
          <span style={{ fontSize: 15, opacity: 0.85 }}>{evenement || 'Votre événement'}</span>
        </div>
        <div className="carte pile" style={{ padding: 20, gap: 12, borderRadius: 24 }}>
          {[['Utilisation', etape >= 2 ? U[usage] : 'Étape 2'], ['Informé par', etape >= 3 ? (contact === 'email' ? 'Email' : 'WhatsApp') : 'Étape 3'], ['Délai', 'Selon la date']].map(([k, v], i) => (
            <div key={k} className="rangee" style={{ justifyContent: 'space-between', gap: 10, fontSize: 15 }}><span style={{ color: 'var(--gris2)' }}>{k}</span><strong style={{ color: (i === 0 && etape < 2) || (i === 1 && etape < 3) ? '#8E8A80' : 'var(--encre)' }}>{v}</strong></div>
          ))}
          <p style={{ margin: '4px 0 0', paddingTop: 12, borderTop: '1px dashed var(--ligne)', fontSize: 13, lineHeight: 1.5, color: 'var(--gris2)' }}>Rien n&apos;est envoyé tant que vous n&apos;avez pas cliqué sur « Envoyer ma demande ».</p>
        </div>
      </aside>
    </form>
  );
}
