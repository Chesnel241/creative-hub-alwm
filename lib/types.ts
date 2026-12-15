export type Statut = 'a_verifier' | 'sans_creatif' | 'en_cours' | 'a_valider' | 'livree' | 'annulee';

export const STATUTS: { id: Statut; titre: string; aide: string }[] = [
  { id: 'a_verifier', titre: 'À vérifier', aide: 'Nouvelles demandes' },
  { id: 'sans_creatif', titre: 'Sans créatif', aide: "En attente d'un volontaire" },
  { id: 'en_cours', titre: 'En cours', aide: 'Le créatif travaille' },
  { id: 'a_valider', titre: 'À valider', aide: 'Travail reçu' },
  { id: 'livree', titre: 'Livrées', aide: 'Envoyées au demandeur' }
];

export const LIBELLE_STATUT: Record<Statut, string> = {
  a_verifier: 'En vérification',
  sans_creatif: 'En attente d’un créatif',
  en_cours: 'En cours de réalisation',
  a_valider: 'En contrôle',
  livree: 'Livrée',
  annulee: 'Annulée'
};

export type Fichier = { nom: string; url: string };
export type Evenement = { date: string; texte: string };

export type Demande = {
  id: number;
  token: string;
  type: string;
  evenement: string;
  dateEvenement: string | null;
  langue: string;
  usage: string;
  texte: string;
  fichiers: Fichier[];
  lien: string;
  contactMode: 'whatsapp' | 'email';
  contact: string;
  nom: string;
  eglise: string;
  pays: string;
  statut: Statut;
  creatifId: number | null;
  creatifNom: string | null;
  livrable: Fichier | null;
  version: number;
  historique: Evenement[];
  creeLe: string;
  majLe: string;
};

export type Utilisateur = { id: number; email: string; nom: string; role: 'creatif' | 'coordinateur' };

export const EGLISES: { pays: string; villes: string[] }[] = [
  { pays: 'Gabon', villes: ['Libreville', 'Port-Gentil', 'Franceville'] },
  { pays: 'Cameroun', villes: ['Douala', 'Yaoundé'] },
  { pays: "Côte d'Ivoire", villes: ['Abidjan'] },
  { pays: 'Ouganda', villes: ['Kampala'] },
  { pays: 'France', villes: ['Créteil', 'Lyon', 'Montpellier', 'Paris'] },
  { pays: 'Belgique', villes: ['Bruxelles'] }
];
