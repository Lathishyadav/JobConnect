import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pool from './config/db.js';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';
import applicationRoutes from './routes/applications.js';
import externalJobRoutes from './routes/externalJobs.js';
import savedJobRoutes from './routes/savedJobs.js';
import notificationRoutes from './routes/notifications.js';
import profileRoutes from './routes/profiles.js';
import adminRoutes from './routes/admin.js';
import resumeRoutes from './routes/resumes.js';

export const app = express();

app.use(helmet());
app.use(cors({
  origin: env.clientUrl,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}));

app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/external-jobs', externalJobRoutes);
app.use('/api/saved-jobs', savedJobRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/resumes', resumeRoutes);

app.get('/', (_req, res) => {
  res.json({
    name: 'JobConnect API',
    status: 'running',
    frontend: env.clientUrl,
    health: '/api/health',
  });
});

app.get('/api/health', async (_req, res, next) => {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({
      status: 'degraded',
      database: 'not_configured',
      message: 'Set DATABASE_URL in server/.env',
    });
  }

  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({
    message: error.status ? error.message : 'Internal server error',
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(env.port, () => {
    console.log(`JobConnect API running on port ${env.port}`);
  });
}
