import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get calendar events
router.get('/', async (req, res, next) => {
  try {
    const { debut, fin, types } = req.query;
    const userId = req.user.userId;

    const events = [];
    const typesArray = types ? types.split(',') : ['devis', 'facture', 'relance'];

    const startDate = debut ? new Date(debut) : new Date();
    const endDate = fin ? new Date(fin) : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    // Get devis events
    if (typesArray.includes('devis')) {
      const devis = await prisma.devis.findMany({
        where: {
          userId,
          OR: [
            {
              dateDebut: {
                gte: startDate,
                lte: endDate
              }
            },
            {
              dateFin: {
                gte: startDate,
                lte: endDate
              }
            }
          ]
        }
      });

      devis.forEach(d => {
        events.push({
          id: `devis-${d.id}`,
          type: 'devis',
          title: `📄 ${d.objet}`,
          start: d.dateDebut,
          end: d.dateFin,
          data: d
        });
      });
    }

    // Get facture events
    if (typesArray.includes('facture')) {
      const factures = await prisma.facture.findMany({
        where: {
          userId,
          dateEcheance: {
            gte: startDate,
            lte: endDate
          }
        }
      });

      factures.forEach(f => {
        const icon = f.statut === 'reglee' ? '✅' : '💰';
        events.push({
          id: `facture-${f.id}`,
          type: 'facture',
          title: `${icon} ${f.objet} - Échéance`,
          start: f.dateEcheance,
          end: f.dateEcheance,
          data: f
        });
      });
    }

    // Get notification events
    if (typesArray.includes('relance')) {
      const notifications = await prisma.notification.findMany({
        where: {
          userId,
          dateProgrammee: {
            gte: startDate,
            lte: endDate
          },
          type: {
            in: ['relance_j7', 'relance_j3', 'relance_echeance', 'relance_retard']
          }
        },
        include: {
          facture: true
        }
      });

      notifications.forEach(n => {
        events.push({
          id: `notification-${n.id}`,
          type: 'relance',
          title: `📧 ${n.titre}`,
          start: n.dateProgrammee,
          end: n.dateProgrammee,
          data: n
        });
      });
    }

    res.json(events);
  } catch (error) {
    next(error);
  }
});

export default router;
