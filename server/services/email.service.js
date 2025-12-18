import { formatDate } from '../utils/dateHelpers.js';

/**
 * Default email templates
 */
const DEFAULT_TEMPLATES = {
  relance_j7: {
    objet: 'Suivi facture n°{numero} - {client_nom}',
    corps: `Bonjour {prenom_contact},

J'espère que tout va bien de votre côté.

Je me permets de vous contacter concernant la facture n°{numero} d'un montant de {montant}€, émise le {date_emission} suite à {objet}.

La date d'échéance étant fixée au {date_echeance}, je souhaitais m'assurer que tout est en ordre de votre côté et que la facture a bien été transmise à votre service comptable pour mise en règlement.

N'hésitez pas à me contacter si vous avez besoin de renseignements complémentaires.

Cordialement,
{user_nom}
{user_signature}`
  },

  relance_retard: {
    objet: 'Relance facture n°{numero} - Échéance dépassée',
    corps: `Bonjour {prenom_contact},

Je me permets de revenir vers vous concernant la facture n°{numero} d'un montant de {montant}€.

La date d'échéance fixée au {date_echeance} étant désormais dépassée, je souhaitais m'assurer qu'il n'y a pas eu un oubli ou un problème particulier concernant le règlement de cette facture.

Pourriez-vous me confirmer la mise en paiement de celle-ci ?

Je reste à votre disposition pour toute question.

Cordialement,
{user_nom}
{user_signature}`
  }
};

/**
 * Extract first name from full name
 * Example: "Marie Dupont" -> "Marie"
 */
function extractPrenom(fullName) {
  if (!fullName) return '';

  const parts = fullName.trim().split(' ');
  return parts[0];
}

/**
 * Replace variables in template
 */
function replaceVariables(template, variables) {
  let result = template;

  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(regex, value || '');
  }

  return result;
}

/**
 * Generate email for relance
 */
export async function generateEmailRelance(facture, user, type = 'j7') {
  // Get template
  const template = DEFAULT_TEMPLATES[`relance_${type}`] || DEFAULT_TEMPLATES.relance_j7;

  // Prepare variables
  const variables = {
    numero: facture.numero,
    client_nom: facture.clientNom,
    prenom_contact: extractPrenom(facture.clientNom),
    montant: parseFloat(facture.montantTtc).toFixed(2),
    date_emission: formatDate(facture.dateEmission),
    date_echeance: formatDate(facture.dateEcheance),
    objet: facture.objet,
    user_nom: user.nom && user.prenom ? `${user.prenom} ${user.nom}` : user.nom || user.email,
    user_signature: user.signatureEmail || ''
  };

  // Generate email
  const email = {
    objet: replaceVariables(template.objet, variables),
    corps: replaceVariables(template.corps, variables)
  };

  return email;
}

/**
 * Generate email for custom template
 */
export async function generateCustomEmail(template, data) {
  const variables = {
    ...data,
    prenom_contact: extractPrenom(data.client_nom || data.clientNom || '')
  };

  return {
    objet: replaceVariables(template.objet, variables),
    corps: replaceVariables(template.corps, variables)
  };
}
