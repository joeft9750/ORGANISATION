import { PrismaClient } from '@prisma/client';
import { subDays, startOfDay } from '../utils/dateHelpers.js';

const prisma = new PrismaClient();

/**
 * Run cleanup tasks
 * This should be run daily at 2:00 AM
 */
export async function runCleanupCron() {
  console.log('🧹 Starting cleanup cron job...');

  try {
    await cleanupCompletedTaches();
    await cleanupOldNotifications();
    console.log('✅ Cleanup cron completed successfully');
  } catch (error) {
    console.error('❌ Error in cleanup cron:', error);
  }
}

/**
 * Delete completed taches older than 24 hours
 */
async function cleanupCompletedTaches() {
  console.log('🗑️ Cleaning up completed taches...');

  const yesterday = subDays(new Date(), 1);

  const result = await prisma.tache.deleteMany({
    where: {
      complete: true,
      completedAt: {
        lte: yesterday
      }
    }
  });

  console.log(`✅ Deleted ${result.count} completed taches`);
}

/**
 * Delete read notifications older than 30 days
 */
async function cleanupOldNotifications() {
  console.log('🗑️ Cleaning up old notifications...');

  const thirtyDaysAgo = subDays(new Date(), 30);

  const result = await prisma.notification.deleteMany({
    where: {
      lue: true,
      createdAt: {
        lte: thirtyDaysAgo
      }
    }
  });

  console.log(`✅ Deleted ${result.count} old notifications`);
}
