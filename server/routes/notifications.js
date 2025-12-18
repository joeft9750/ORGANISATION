import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get all notifications
router.get('/', async (req, res, next) => {
  try {
    const { lue } = req.query;
    const userId = req.user.userId;

    const where = {
      userId,
      ...(lue !== undefined && { lue: lue === 'true' })
    };

    const notifications = await prisma.notification.findMany({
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
        { lue: 'asc' },
        { priorite: 'asc' },
        { dateProgrammee: 'desc' }
      ]
    });

    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

// Get unread count
router.get('/unread/count', async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const count = await prisma.notification.count({
      where: {
        userId,
        lue: false
      }
    });

    res.json({ count });
  } catch (error) {
    next(error);
  }
});

// Mark as read
router.patch('/:id/lue', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingNotif = await prisma.notification.findFirst({
      where: { id, userId }
    });

    if (!existingNotif) {
      return res.status(404).json({ error: 'Notification non trouvée.' });
    }

    const notification = await prisma.notification.update({
      where: { id },
      data: { lue: true }
    });

    res.json(notification);
  } catch (error) {
    next(error);
  }
});

// Mark all as read
router.patch('/all/lue', async (req, res, next) => {
  try {
    const userId = req.user.userId;

    await prisma.notification.updateMany({
      where: { userId, lue: false },
      data: { lue: true }
    });

    res.json({ message: 'Toutes les notifications ont été marquées comme lues.' });
  } catch (error) {
    next(error);
  }
});

// Delete notification
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Check ownership
    const existingNotif = await prisma.notification.findFirst({
      where: { id, userId }
    });

    if (!existingNotif) {
      return res.status(404).json({ error: 'Notification non trouvée.' });
    }

    await prisma.notification.delete({
      where: { id }
    });

    res.json({ message: 'Notification supprimée avec succès.' });
  } catch (error) {
    next(error);
  }
});

export default router;
