import { getDaysUntil } from './dates';
import { Devis, Facture, DevisStatut, FactureStatut } from '@/types';

/**
 * Get color for devis based on days until end date
 */
export function getDevisColor(devis: Devis): string {
  if (devis.statut === 'facture' || devis.statut === 'refuse') {
    return 'bg-gray-500 text-white';
  }

  const daysUntil = getDaysUntil(devis.dateFin);

  if (daysUntil < 0) {
    return 'bg-gray-500 text-white'; // Terminated
  }
  if (daysUntil < 3) {
    return 'bg-red-500 text-white'; // 🔴 RED
  }
  if (daysUntil < 7) {
    return 'bg-orange-500 text-white'; // 🟡 ORANGE
  }
  return 'bg-green-500 text-white'; // 🟢 GREEN
}

/**
 * Get color for devis badge
 */
export function getDevisBadgeColor(devis: Devis): string {
  const daysUntil = getDaysUntil(devis.dateFin);

  if (devis.statut === 'facture') return 'badge-gray';
  if (devis.statut === 'refuse') return 'badge-gray';
  if (daysUntil < 0) return 'badge-gray';
  if (daysUntil < 3) return 'badge-danger';
  if (daysUntil < 7) return 'badge-warning';
  return 'badge-success';
}

/**
 * Get color for facture based on status and days until due date
 */
export function getFactureColor(facture: Facture): string {
  if (facture.statut === 'reglee') {
    return 'bg-green-500 text-white'; // 🟢 GREEN
  }

  const daysUntil = getDaysUntil(facture.dateEcheance);

  if (daysUntil < 0) {
    return 'bg-red-500 text-white'; // 🔴 RED (overdue)
  }
  if (daysUntil < 7) {
    return 'bg-orange-500 text-white'; // 🟡 ORANGE
  }
  return 'bg-blue-500 text-white'; // 🔵 BLUE (OK)
}

/**
 * Get badge color class for facture
 */
export function getFactureBadgeColor(facture: Facture): string {
  if (facture.statut === 'reglee') return 'badge-success';
  if (facture.statut === 'retard') return 'badge-danger';

  const daysUntil = getDaysUntil(facture.dateEcheance);
  if (daysUntil < 0) return 'badge-danger';
  if (daysUntil < 7) return 'badge-warning';
  return 'badge-info';
}

/**
 * Get status label for devis
 */
export function getDevisStatusLabel(statut: DevisStatut): string {
  const labels: Record<DevisStatut, string> = {
    en_cours: 'En cours',
    accepte: 'Accepté',
    refuse: 'Refusé',
    facture: 'Facturé',
  };
  return labels[statut];
}

/**
 * Get status label for facture
 */
export function getFactureStatusLabel(statut: FactureStatut): string {
  const labels: Record<FactureStatut, string> = {
    brouillon: 'Brouillon',
    transmise: 'Transmise',
    en_attente: 'En attente',
    reglee: 'Réglée',
    retard: 'Retard',
  };
  return labels[statut];
}
