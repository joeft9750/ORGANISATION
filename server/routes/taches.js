import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get all taches
router.get('/', async (req, res, next) => {
  try {
    const { complete, categorie, priorite } = req.query;
    const userId = req.user.userId;

    const where = {
      userId,
      ...(complete !== undefined && { complete: complete === 'true' }),
      ...(categorie && { categorie }),
      ...(priorite && { priorite })
    };

    const taches = await prisma.tache.findMany({
      where,
      include: {
        devis: {
          select: {
            id: true,
            numero: true,
            objet: true
          }
        },
        facture: {
          select: {
            id: true,
            numero: true,
            objet: true
          }
        }
      },
      orderBy: [
        { complete: 'asc' },
        { priorite: 'asc' },
        { createdAt: 'desc' }
      ]
    });

    res.json(taches);
  } catch (error) {
    next(error);
  }
});

// Create tache
router.post('/', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { titre, categorie, priorite, devisId, factureId, dateEcheance } = req.body;

    // Validation
    if (!titre) {
      return res.status(400).json({ error: 'Le titre est requis.' });
    }

    const tache = await prisma.tache.create({
      data: {
        userId,
        titre,
        categorie: categorie || 'autre',
        priorite: priorite || 'normal',
        devisId: devisId || null,
        factureId: factureId || null,
        dateEcheance: dateEcheance ? new Date(dateEcheance) : null
      },
      include: {
        devis: {
          select: {
            id: true,
            numero: true,
            objet: true
          }
        },
        facture: {
          select: {
            id: true,
            numero: true,
            objet: true
          }
        }
      }
    });

    res.status(201).json(tache);
  } catch (error) {
    next(error);
  }
});

// Update tache
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingTache = await prisma.tache.findFirst({
      where: { id, userId }
    });

    if (!existingTache) {
      return res.status(404).json({ error: 'Tâche non trouvée.' });
    }

    // Prepare update data
    const updateData = {};
    const allowedFields = ['titre', 'categorie', 'priorite', 'complete', 'dateEcheance'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'dateEcheance') {
          updateData[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else if (field === 'complete') {
          updateData[field] = req.body[field];
          if (req.body[field] === true && !existingTache.complete) {
            updateData.completedAt = new Date();
          } else if (req.body[field] === false) {
            updateData.completedAt = null;
          }
        } else {
          updateData[field] = req.body[field];
        }
      }
    }

    const tache = await prisma.tache.update({
      where: { id },
      data: updateData,
      include: {
        devis: {
          select: {
            id: true,
            numero: true,
            objet: true
          }
        },
        facture: {
          select: {
            id: true,
            numero: true,
            objet: true
          }
        }
      }
    });

    res.json(tache);
  } catch (error) {
    next(error);
  }
});

// Mark as complete
router.patch('/:id/complete', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingTache = await prisma.tache.findFirst({
      where: { id, userId }
    });

    if (!existingTache) {
      return res.status(404).json({ error: 'Tâche non trouvée.' });
    }

    const tache = await prisma.tache.update({
      where: { id },
      data: {
        complete: true,
        completedAt: new Date()
      }
    });

    res.json(tache);
  } catch (error) {
    next(error);
  }
});

// Delete tache
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingTache = await prisma.tache.findFirst({
      where: { id, userId }
    });

    if (!existingTache) {
      return res.status(404).json({ error: 'Tâche non trouvée.' });
    }

    await prisma.tache.delete({
      where: { id }
    });

    res.json({ message: 'Tâche supprimée avec succès.' });
  } catch (error) {
    next(error);
  }
});

export default router;
