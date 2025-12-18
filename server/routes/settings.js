import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Update user profile
router.patch('/profile', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { nom, prenom, signatureEmail } = req.body;

    const updateData = {};
    if (nom !== undefined) updateData.nom = nom;
    if (prenom !== undefined) updateData.prenom = prenom;
    if (signatureEmail !== undefined) updateData.signatureEmail = signatureEmail;

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        nom: true,
        prenom: true,
        signatureEmail: true
      }
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Get email templates
router.get('/email-templates', async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const templates = await prisma.modeleEmail.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(templates);
  } catch (error) {
    next(error);
  }
});

// Create email template
router.post('/email-templates', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { nom, type, objet, corps } = req.body;

    if (!nom || !type || !objet || !corps) {
      return res.status(400).json({
        error: 'Champs requis: nom, type, objet, corps'
      });
    }

    const template = await prisma.modeleEmail.create({
      data: {
        userId,
        nom,
        type,
        objet,
        corps
      }
    });

    res.status(201).json(template);
  } catch (error) {
    next(error);
  }
});

// Update email template
router.patch('/email-templates/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existing = await prisma.modeleEmail.findFirst({
      where: { id, userId }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Modèle non trouvé.' });
    }

    const updateData = {};
    const allowedFields = ['nom', 'type', 'objet', 'corps'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const template = await prisma.modeleEmail.update({
      where: { id },
      data: updateData
    });

    res.json(template);
  } catch (error) {
    next(error);
  }
});

// Delete email template
router.delete('/email-templates/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existing = await prisma.modeleEmail.findFirst({
      where: { id, userId }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Modèle non trouvé.' });
    }

    await prisma.modeleEmail.delete({
      where: { id }
    });

    res.json({ message: 'Modèle supprimé avec succès.' });
  } catch (error) {
    next(error);
  }
});

// Export data
router.get('/export/json', async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const data = {
      user: await prisma.user.findUnique({
        where: { id: userId },
        select: {
          email: true,
          nom: true,
          prenom: true,
          signatureEmail: true
        }
      }),
      devis: await prisma.devis.findMany({ where: { userId } }),
      factures: await prisma.facture.findMany({ where: { userId } }),
      taches: await prisma.tache.findMany({ where: { userId } }),
      notifications: await prisma.notification.findMany({ where: { userId } })
    };

    res.json(data);
  } catch (error) {
    next(error);
  }
});

export default router;
