export interface User {
  id: string;
  email: string;
  nom?: string | null;
  prenom?: string | null;
  signatureEmail?: string | null;
  createdAt: string;
}

export type DevisStatut = 'en_cours' | 'accepte' | 'refuse' | 'facture';

export interface Devis {
  id: string;
  userId: string;
  numero: string;
  clientNom: string;
  clientEntreprise?: string | null;
  clientEmail?: string | null;
  clientTelephone?: string | null;
  objet: string;
  description?: string | null;
  dateDebut: string;
  dateFin: string;
  montantHt?: number | null;
  montantTtc: number;
  tauxTva: number;
  statut: DevisStatut;
  factureId?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  facture?: {
    id: string;
    numero: string;
    statut: FactureStatut;
  } | null;
}

export type FactureStatut = 'brouillon' | 'transmise' | 'en_attente' | 'reglee' | 'retard';

export interface Facture {
  id: string;
  userId: string;
  devisId?: string | null;
  numero: string;
  clientNom: string;
  clientEmail?: string | null;
  objet: string;
  dateEmission: string;
  dateEcheance: string;
  dateReglement?: string | null;
  montantTtc: number;
  statut: FactureStatut;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  devis?: {
    id: string;
    numero: string;
  } | null;
}

export type TacheCategorie = 'devis' | 'facture' | 'relance' | 'autre';
export type TachePriorite = 'urgent' | 'normal' | 'faible';

export interface Tache {
  id: string;
  userId: string;
  titre: string;
  categorie: TacheCategorie;
  priorite: TachePriorite;
  complete: boolean;
  devisId?: string | null;
  factureId?: string | null;
  dateEcheance?: string | null;
  createdAt: string;
  completedAt?: string | null;
  devis?: {
    id: string;
    numero: string;
    objet: string;
  } | null;
  facture?: {
    id: string;
    numero: string;
    objet: string;
  } | null;
}

export type NotificationType =
  | 'facturation'
  | 'relance_j7'
  | 'relance_j3'
  | 'relance_echeance'
  | 'relance_retard'
  | 'formation_imminente';

export type NotificationPriorite = 'critique' | 'important' | 'info';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  titre: string;
  message: string;
  priorite: NotificationPriorite;
  lue: boolean;
  devisId?: string | null;
  factureId?: string | null;
  dateProgrammee: string;
  createdAt: string;
  devis?: {
    id: string;
    numero: string;
    objet: string;
  } | null;
  facture?: {
    id: string;
    numero: string;
    objet: string;
  } | null;
}

export interface DashboardStats {
  devis_en_cours: number;
  factures_attente: number;
  montant_a_encaisser: number;
  prochaine_echeance: {
    date: string;
    numero: string;
    client: string;
  } | null;
  activites_recentes: Array<{
    type: 'devis' | 'facture';
    id: string;
    numero: string;
    objet: string;
    clientNom: string;
    createdAt: string;
    statut: string;
  }>;
}

export interface CalendarEvent {
  id: string;
  type: 'devis' | 'facture' | 'relance';
  title: string;
  start: Date;
  end: Date;
  data: any;
}

export interface EmailTemplate {
  objet: string;
  corps: string;
}

export type ModeleEmailType = 'relance_j7' | 'relance_retard' | 'autre';

export interface ModeleEmail {
  id: string;
  userId: string;
  nom: string;
  type: ModeleEmailType;
  objet: string;
  corps: string;
  createdAt: string;
}
