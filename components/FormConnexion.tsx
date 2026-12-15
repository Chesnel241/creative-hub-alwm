'use client';
import { useActionState } from 'react';
import { demanderLien } from '@/app/actions';

export default function FormConnexion() {
  const [etat, action, envoi] = useActionState(demanderLien, {});
  if (etat?.ok) {
    return (
      <div className="carte entre pile" style={{ padding: 24, gap: 12 }}>
        <span className="succes" style={{ width: 56, height: 56, borderRadius: 18, background: 'var(--vert)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg></span>
        <strong style={{ fontSize: 19 }}>Regardez votre boîte mail</strong>
        <span className="aide">Le lien est valable 30 minutes. Pensez à vérifier les courriers indésirables.</span>
        {etat.lienDemo && <a className="btn btn-vert" href={etat.lienDemo} style={{ alignSelf: 'flex-start' }}>Mode démo : se connecter directement</a>}
      </div>
    );
  }
  return (
    <form action={action} className="pile entre" style={{ ['--i' as string]: 3, gap: 14 }}>
      <label className="champ">Votre email<input className="saisie" type="email" name="email" required autoComplete="email" placeholder="Ex : jordan@gmail.com" /></label>
      <label className="champ">Votre nom<span className="aide">Seulement la première fois.</span><input className="saisie" name="nom" autoComplete="name" placeholder="Ex : Jordan Mba" /></label>
      {etat?.erreur && <p className="erreur" role="alert" style={{ margin: 0 }}>{etat.erreur}</p>}
      <button className="btn btn-vert" disabled={envoi} style={{ alignSelf: 'flex-start' }}>{envoi ? 'Envoi…' : 'Recevoir mon lien'}</button>
    </form>
  );
}
