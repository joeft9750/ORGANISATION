import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';
import { generateDevisNumero } from '../utils/generators.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get all devis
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

    const devis = await prisma.devis.findMany({
      where,
      include: {
        facture: {
          select: {
            id: true,
            numero: true,
            statut: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(devis);
  } catch (error) {
    next(error);
  }
});

// Get single devis
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const devis = await prisma.devis.findFirst({
      where: { id, userId },
      include: {
        facture: true
      }
    });

    if (!devis) {
      return res.status(404).json({ error: 'Devis non trouvé.' });
    }

    res.json(devis);
  } catch (error) {
    next(error);
  }
});

// Create devis
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const {
      numero,
      clientNom,
      clientEntreprise,
      clientEmail,
      clientTelephone,
      objet,
      description,
      dateDebut,
      dateFin,
      montantHt,
      montantTtc,
      tauxTva,
      statut,
      notes
    } = req.body;

    // Validation
    if (!clientNom || !objet || !dateDebut || !dateFin || !montantTtc) {
      return res.status(400).json({
        error: 'Champs requis: clientNom, objet, dateDebut, dateFin, montantTtc'
      });
    }

    // Generate numero if not provided
    const finalNumero = numero || await generateDevisNumero();

    const devis = await prisma.devis.create({
      data: {
        userId,
        numero: finalNumero,
        clientNom,
        clientEntreprise,
        clientEmail,
        clientTelephone,
        objet,
        description,
        dateDebut: new Date(dateDebut),
        dateFin: new Date(dateFin),
        montantHt: montantHt ? parseFloat(montantHt) : null,
        montantTtc: parseFloat(montantTtc),
        tauxTva: tauxTva ? parseFloat(tauxTva) : 20.00,
        statut: statut || 'en_cours',
        notes
      }
    });

    res.status(201).json(devis);
  } catch (error) {
    next(error);
  }
});

// Update devis
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingDevis = await prisma.devis.findFirst({
      where: { id, userId }
    });

    if (!existingDevis) {
      return res.status(404).json({ error: 'Devis non trouvé.' });
    }

    // Prepare update data
    const updateData = {};
    const allowedFields = [
      'numero', 'clientNom', 'clientEntreprise', 'clientEmail', 'clientTelephone',
      'objet', 'description', 'dateDebut', 'dateFin', 'montantHt', 'montantTtc',
      'tauxTva', 'statut', 'notes'
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'dateDebut' || field === 'dateFin') {
          updateData[field] = new Date(req.body[field]);
        } else if (field === 'montantHt' || field === 'montantTtc' || field === 'tauxTva') {
          updateData[field] = parseFloat(req.body[field]);
        } else {
          updateData[field] = req.body[field];
        }
      }
    }

    const devis = await prisma.devis.update({
      where: { id },
      data: updateData
    });

    res.json(devis);
  } catch (error) {
    next(error);
  }
});

// Delete devis
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingDevis = await prisma.devis.findFirst({
      where: { id, userId }
    });

    if (!existingDevis) {
      return res.status(404).json({ error: 'Devis non trouvé.' });
    }

    await prisma.devis.delete({
      where: { id }
    });

    res.json({ message: 'Devis supprimé avec succès.' });
  } catch (error) {
    next(error);
  }
});

// Generate facture from devis
router.post('/:id/generer-facture', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Get devis
    const devis = await prisma.devis.findFirst({
      where: { id, userId }
    });

    if (!devis) {
      return res.status(404).json({ error: 'Devis non trouvé.' });
    }

    if (devis.factureId) {
      return res.status(400).json({ error: 'Une facture a déjà été générée pour ce devis.' });
    }

    // Generate facture numero
    const { generateFactureNumero } = await import('../utils/generators.js');
    const numeroFacture = await generateFactureNumero();

    // Create facture
    const facture = await prisma.facture.create({
      data: {
        userId,
        devisId: devis.id,
        numero: numeroFacture,
        clientNom: devis.clientNom,
        clientEmail: devis.clientEmail,
        objet: devis.objet,
        dateEmission: new Date(),
        dateEcheance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
        montantTtc: devis.montantTtc,
        statut: 'transmise'
      }
    });

    // Update devis
    await prisma.devis.update({
      where: { id },
      data: {
        statut: 'facture',
        factureId: facture.id
      }
    });

    res.status(201).json(facture);
  } catch (error) {
    next(error);
  }
});

export default router;
