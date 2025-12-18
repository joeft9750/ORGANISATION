import { PrismaClient } from '@prisma/client';
import {
  startOfDay,
  endOfDay,
  subDays,
  addDays,
  formatDate
} from '../utils/dateHelpers.js';

const prisma = new PrismaClient();

/**
 * Run all notification generation tasks
 * This should be run daily at 8:00 AM
 */
export async function runNotificationsCron() {
  console.log('🔔 Starting notifications cron job...');

  try {
    await generateFacturationNotifications();
    await generateRelanceNotifications();
    console.log('✅ Notifications cron completed successfully');
  } catch (error) {
    console.error('❌ Error in notifications cron:', error);
  }
}

/**
 * Generate facturation notifications (J+1 after devis end date)
 */
async function generateFacturationNotifications() {
  console.log('📄 Generating facturation notifications...');

  const yesterday = subDays(new Date(), 1);
  const yesterdayStart = startOfDay(yesterday);
  const yesterdayEnd = endOfDay(yesterday);

  // Find devis that ended yesterday
  const devisTermines = await prisma.devis.findMany({
    where: {
      dateFin: {
        gte: yesterdayStart,
        lte: yesterdayEnd
      },
      statut: {
        not: 'facture'
      }
    }
  });

  console.log(`Found ${devisTermines.length} devis to invoice`);

  for (const devis of devisTermines) {
    // Create notification
    await prisma.notification.create({
      data: {
        userId: devis.userId,
        type: 'facturation',
        titre: `Facturer le devis ${devis.numero}`,
        message: `Le séminaire "${devis.objet}" - Devis n°${devis.numero} est terminé. Facturer maintenant ?`,
        priorite: 'critique',
        devisId: devis.id,
        dateProgrammee: new Date()
      }
    });

    // Create tache
    await prisma.tache.create({
      data: {
        userId: devis.userId,
        titre: `Facturer devis ${devis.numero}`,
        categorie: 'facture',
        priorite: 'urgent',
        devisId: devis.id
      }
    });

    console.log(`✅ Created facturation notification for devis ${devis.numero}`);
  }
}

/**
 * Generate relance notifications for factures
 */
async function generateRelanceNotifications() {
  console.log('📧 Generating relance notifications...');

  const today = startOfDay(new Date());

  // J-7: Relance préventive
  await generateRelanceJ7(today);

  // J-3: Alerte échéance proche
  await generateRelanceJ3(today);

  // J: Jour d'échéance
  await generateRelanceEcheance(today);

  // J+7: Retard de paiement
  await generateRelanceRetard(today);
}

/**
 * J-7: Relance préventive
 */
async function generateRelanceJ7(today) {
  const dateJ7 = startOfDay(addDays(today, 7));

  const factures = await prisma.facture.findMany({
    where: {
      dateEcheance: {
        gte: dateJ7,
        lt: endOfDay(dateJ7)
      },
      statut: {
        notIn: ['reglee', 'brouillon']
      }
    }
  });

  console.log(`J-7: Found ${factures.length} factures`);

  for (const facture of factures) {
    // Check if notification already exists
    const existing = await prisma.notification.findFirst({
      where: {
        factureId: facture.id,
        type: 'relance_j7'
      }
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: facture.userId,
          type: 'relance_j7',
          titre: `Relance préventive - Facture ${facture.numero}`,
          message: `Relance préventive à effectuer : Facture n°${facture.numero} - Client ${facture.clientNom} - Échéance le ${formatDate(facture.dateEcheance)}`,
          priorite: 'important',
          factureId: facture.id,
          dateProgrammee: new Date()
        }
      });

      console.log(`✅ Created J-7 notification for facture ${facture.numero}`);
    }
  }
}

/**
 * J-3: Alerte échéance proche
 */
async function generateRelanceJ3(today) {
  const dateJ3 = startOfDay(addDays(today, 3));

  const factures = await prisma.facture.findMany({
    where: {
      dateEcheance: {
        gte: dateJ3,
        lt: endOfDay(dateJ3)
      },
      statut: {
        notIn: ['reglee', 'brouillon']
      }
    }
  });

  console.log(`J-3: Found ${factures.length} factures`);

  for (const facture of factures) {
    const existing = await prisma.notification.findFirst({
      where: {
        factureId: facture.id,
        type: 'relance_j3'
      }
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: facture.userId,
          type: 'relance_j3',
          titre: `Échéance proche - ${facture.numero}`,
          message: `Échéance dans 3 jours - Facture n°${facture.numero} - Client ${facture.clientNom}`,
          priorite: 'important',
          factureId: facture.id,
          dateProgrammee: new Date()
        }
      });

      console.log(`✅ Created J-3 notification for facture ${facture.numero}`);
    }
  }
}

/**
 * J: Jour d'échéance
 */
async function generateRelanceEcheance(today) {
  const factures = await prisma.facture.findMany({
    where: {
      dateEcheance: {
        gte: today,
        lt: endOfDay(today)
      },
      statut: {
        notIn: ['reglee', 'brouillon']
      }
    }
  });

  console.log(`J (échéance): Found ${factures.length} factures`);

  for (const facture of factures) {
    const existing = await prisma.notification.findFirst({
      where: {
        factureId: facture.id,
        type: 'relance_echeance'
      }
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: facture.userId,
          type: 'relance_echeance',
          titre: `Échéance aujourd'hui - ${facture.numero}`,
          message: `Échéance aujourd'hui - Facture n°${facture.numero} - Client ${facture.clientNom}`,
          priorite: 'critique',
          factureId: facture.id,
          dateProgrammee: new Date()
        }
      });

      // Update facture status if still en_attente
      if (facture.statut === 'en_attente') {
        await prisma.facture.update({
          where: { id: facture.id },
          data: { statut: 'en_attente' }
        });
      }

      console.log(`✅ Created échéance notification for facture ${facture.numero}`);
    }
  }
}

/**
 * J+7: Retard de paiement
 */
async function generateRelanceRetard(today) {
  const dateRetard = startOfDay(subDays(today, 7));

  const factures = await prisma.facture.findMany({
    where: {
      dateEcheance: {
        gte: dateRetard,
        lt: endOfDay(dateRetard)
      },
      statut: {
        notIn: ['reglee', 'brouillon']
      }
    }
  });

  console.log(`J+7 (retard): Found ${factures.length} factures`);

  for (const facture of factures) {
    // Update status to retard
    await prisma.facture.update({
      where: { id: facture.id },
      data: { statut: 'retard' }
    });

    const existing = await prisma.notification.findFirst({
      where: {
        factureId: facture.id,
        type: 'relance_retard'
      }
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: facture.userId,
          type: 'relance_retard',
          titre: `⚠️ Retard de paiement - ${facture.numero}`,
          message: `⚠️ Retard de paiement - Facture n°${facture.numero} - Échéance dépassée depuis 7 jours - Client ${facture.clientNom}`,
          priorite: 'critique',
          factureId: facture.id,
          dateProgrammee: new Date()
        }
      });

      console.log(`✅ Created retard notification for facture ${facture.numero}`);
    }
  }
}
