import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';

// Load environment variables
dotenv.config();

// Routes
import authRoutes from './routes/auth.js';
import devisRoutes from './routes/devis.js';
import facturesRoutes from './routes/factures.js';
import tachesRoutes from './routes/taches.js';
import notificationsRoutes from './routes/notifications.js';
import dashboardRoutes from './routes/dashboard.js';
import importRoutes from './routes/import.js';
import eventsRoutes from './routes/events.js';
import settingsRoutes from './routes/settings.js';

// Cron jobs
import { runNotificationsCron } from './cron/notifications.cron.js';
import { runCleanupCron } from './cron/cleanup.cron.js';

// Middleware
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/devis', devisRoutes);
app.use('/api/factures', facturesRoutes);
app.use('/api/taches', tachesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/import', importRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/settings', settingsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);

  // Start cron jobs if enabled
  if (process.env.ENABLE_CRON !== 'false') {
    console.log('⏰ Starting cron jobs...');

    // Run notifications cron every day at 8:00 AM
    const hour = process.env.NOTIFICATION_HOUR || 8;
    cron.schedule(`0 ${hour} * * *`, () => {
      console.log('🔔 Running notifications cron...');
      runNotificationsCron();
    });

    // Run cleanup cron every day at 2:00 AM
    cron.schedule('0 2 * * *', () => {
      console.log('🧹 Running cleanup cron...');
      runCleanupCron();
    });

    console.log('✅ Cron jobs scheduled');
  }
});

export default app;
