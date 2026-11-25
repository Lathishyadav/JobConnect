import { Router } from 'express';
import multer from 'multer';
import { put } from '@vercel/blob';
import { authenticate, authorize } from '../middleware/auth.js';
import pool from '../config/db.js';
import { env } from '../config/env.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    callback(null, ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.mimetype));
  },
});

router.post('/', authenticate, authorize('job_seeker'), upload.single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Upload a PDF or DOC/DOCX resume under 5 MB' });
    if (!env.vercelBlobToken) return res.status(503).json({ message: 'BLOB_READ_WRITE_TOKEN is not configured' });

    const safeName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-');
    const blob = await put(`resumes/${req.user.sub}/${Date.now()}-${safeName}`, req.file.buffer, {
      access: 'private',
      token: env.vercelBlobToken,
      contentType: req.file.mimetype,
      addRandomSuffix: false,
    });
    await pool.query(
      'UPDATE job_seeker_profiles SET resume_url=$1 WHERE user_id=$2',
      [blob.url, req.user.sub],
    );
    res.status(201).json({ resumeUrl: blob.url });
  } catch (error) {
    next(error);
  }
});

export default router;
