import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';
import { generateFactureNumero } from '../utils/generators.js';
import { generateEmailRelance } from '../services/email.service.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get all factures
router.get('/', async (req, res, next) => {
  try {
    const { statut, search } = req.query;
    const userId = req.user.userId;

    const where = {
      userId,
      ...(statut && { statut }),
      ...(search && {
        OR: [
          { numero: { contains: search, mode: 'insensitive' } },
          { clientNom: { contains: search, mode: 'insensitive' } },
          { objet: { contains: search, mode: 'insensitive' } }
        ]
      })
    };

    const factures = await prisma.facture.findMany({
      where,
      include: {
        devis: {
          select: {
            id: true,
            numero: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(factures);
  } catch (error) {
    next(error);
  }
});

// Get single facture
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const facture = await prisma.facture.findFirst({
      where: { id, userId },
      include: {
        devis: true
      }
    });

    if (!facture) {
      return res.status(404).json({ error: 'Facture non trouvée.' });
    }

    res.json(facture);
  } catch (error) {
    next(error);
  }
});

// Create facture
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const {
      numero,
      clientNom,
      clientEmail,
      objet,
      dateEmission,
      dateEcheance,
      montantTtc,
      statut,
      notes
    } = req.body;

    // Validation
    if (!clientNom || !objet || !dateEcheance || !montantTtc) {
      return res.status(400).json({
        error: 'Champs requis: clientNom, objet, dateEcheance, montantTtc'
      });
    }

    // Generate numero if not provided
    const finalNumero = numero || await generateFactureNumero();

    const facture = await prisma.facture.create({
      data: {
        userId,
        numero: finalNumero,
        clientNom,
        clientEmail,
        objet,
        dateEmission: dateEmission ? new Date(dateEmission) : new Date(),
        dateEcheance: new Date(dateEcheance),
        montantTtc: parseFloat(montantTtc),
        statut: statut || 'brouillon',
        notes
      }
    });

    res.status(201).json(facture);
  } catch (error) {
    next(error);
  }
});

// Update facture
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingFacture = await prisma.facture.findFirst({
      where: { id, userId }
    });

    if (!existingFacture) {
      return res.status(404).json({ error: 'Facture non trouvée.' });
    }

    // Prepare update data
    const updateData = {};
    const allowedFields = [
      'numero', 'clientNom', 'clientEmail', 'objet', 'dateEmission',
      'dateEcheance', 'dateReglement', 'montantTtc', 'statut', 'notes'
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'dateEmission' || field === 'dateEcheance' || field === 'dateReglement') {
          updateData[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else if (field === 'montantTtc') {
          updateData[field] = parseFloat(req.body[field]);
        } else {
          updateData[field] = req.body[field];
        }
      }
    }

    const facture = await prisma.facture.update({
      where: { id },
      data: updateData
    });

    res.json(facture);
  } catch (error) {
    next(error);
  }
});

// Delete facture
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingFacture = await prisma.facture.findFirst({
      where: { id, userId }
    });

    if (!existingFacture) {
      return res.status(404).json({ error: 'Facture non trouvée.' });
    }

    // If linked to a devis, update devis status
    if (existingFacture.devisId) {
      await prisma.devis.update({
        where: { id: existingFacture.devisId },
        data: {
          statut: 'accepte',
          factureId: null
        }
      });
    }

    await prisma.facture.delete({
      where: { id }
    });

    res.json({ message: 'Facture supprimée avec succès.' });
  } catch (error) {
    next(error);
  }
});

// Mark as paid
router.patch('/:id/reglee', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { dateReglement } = req.body;

    // Check ownership
    const existingFacture = await prisma.facture.findFirst({
      where: { id, userId }
    });

    if (!existingFacture) {
      return res.status(404).json({ error: 'Facture non trouvée.' });
    }

    const facture = await prisma.facture.update({
      where: { id },
      data: {
        statut: 'reglee',
        dateReglement: dateReglement ? new Date(dateReglement) : new Date()
      }
    });

    // Delete related pending notifications
    await prisma.notification.deleteMany({
      where: {
        factureId: id,
        lue: false
      }
    });

    res.json(facture);
  } catch (error) {
    next(error);
  }
});

// Generate email relance
router.post('/:id/generer-email-relance', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { type } = req.body; // 'j7' or 'retard'

    // Get facture
    const facture = await prisma.facture.findFirst({
      where: { id, userId }
    });

    if (!facture) {
      return res.status(404).json({ error: 'Facture non trouvée.' });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    // Generate email
    const email = await generateEmailRelance(facture, user, type || 'j7');

    res.json(email);
  } catch (error) {
    next(error);
  }
});

export default router;
