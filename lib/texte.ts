/** Met en minuscules, retire les accents et la ponctuation, découpe en mots. */
export function mots(t: string): string[] {
  return (t || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Vrai si chaque mot tapé correspond au début (ou, à partir de 4 lettres, à une partie)
 * d'un des mots du nom, de l'église ou du pays. Ordre, majuscules et accents indifférents.
 */
export function correspond(recherche: string, cible: string): boolean {
  const q = mots(recherche);
  if (!q.length) return false;
  const champs = mots(cible);
  return q.every((m) => champs.some((c) => c.startsWith(m) || (m.length > 3 && c.includes(m))));
}

export function dateFr(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

export function joursAvant(iso: string | null): number | null {
  if (!iso) return null;
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  if (isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / 86400000);
}

export function delai(iso: string | null): string {
  const j = joursAvant(iso);
  if (j === null) return 'Sans date';
  if (j < 0) return 'Date passée';
  if (j === 0) return "Aujourd'hui";
  if (j === 1) return 'Demain';
  return `Dans ${j} jours`;
}
