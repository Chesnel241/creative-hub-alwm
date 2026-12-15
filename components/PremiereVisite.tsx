'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** À la toute première visite, montre l'animation d'ouverture une seule fois. */
export default function PremiereVisite() {
  const router = useRouter();
  useEffect(() => {
    try {
      if (!localStorage.getItem('ch_intro_vue')) { localStorage.setItem('ch_intro_vue', '1'); router.replace('/bienvenue'); }
    } catch { /* stockage indisponible : on ne montre pas l'intro */ }
  }, [router]);
  return null;
}
