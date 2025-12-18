import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get dashboard stats
router.get('/stats', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const now = new Date();

    // Count devis en cours
    const devisEnCours = await prisma.devis.count({
      where: {
        userId,
        statut: { in: ['en_cours', 'accepte'] }
      }
    });

    // Count factures en attente
    const facturesAttente = await prisma.facture.count({
      where: {
        userId,
        statut: { in: ['transmise', 'en_attente'] }
      }
    });

    // Calculate montant à encaisser
    const facturesNonReglees = await prisma.facture.findMany({
      where: {
        userId,
        statut: { not: 'reglee' }
      },
      select: {
        montantTtc: true
      }
    });

    const montantAEncaisser = facturesNonReglees.reduce(
      (sum, f) => sum + parseFloat(f.montantTtc),
      0
    );

    // Get next deadline
    const prochaineFacture = await prisma.facture.findFirst({
      where: {
        userId,
        statut: { not: 'reglee' },
        dateEcheance: { gte: now }
      },
      orderBy: { dateEcheance: 'asc' },
      select: {
        dateEcheance: true,
        numero: true,
        clientNom: true
      }
    });

    // Get recent activities
    const recentDevis = await prisma.devis.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        numero: true,
        objet: true,
        clientNom: true,
        createdAt: true,
        statut: true
      }
    });

    const recentFactures = await prisma.facture.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        numero: true,
        objet: true,
        clientNom: true,
        createdAt: true,
        statut: true
      }
    });

    const activitesRecentes = [
      ...recentDevis.map(d => ({
        type: 'devis',
        ...d
      })),
      ...recentFactures.map(f => ({
        type: 'facture',
        ...f
      }))
    ]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);

    res.json({
      devis_en_cours: devisEnCours,
      factures_attente: facturesAttente,
      montant_a_encaisser: montantAEncaisser,
      prochaine_echeance: prochaineFacture ? {
        date: prochaineFacture.dateEcheance,
        numero: prochaineFacture.numero,
        client: prochaineFacture.clientNom
      } : null,
      activites_recentes: activitesRecentes
    });
  } catch (error) {
    next(error);
  }
});

export default router;
