import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('job_seeker'));

router.get('/', async (req, res, next) => {
  const result = await pool.query(
    `SELECT j.* FROM saved_jobs s JOIN jobs j ON j.id = s.job_id
     WHERE s.user_id = $1 ORDER BY s.created_at DESC`,
    [req.user.sub],
  ).catch(next);
  if (result) res.json({ jobs: result.rows });
});

router.put('/:jobId', async (req, res, next) => {
  try {
    await pool.query(
      'INSERT INTO saved_jobs (user_id, job_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
      [req.user.sub, req.params.jobId],
    );
    res.status(201).json({ saved: true });
  } catch (error) { next(error); }
});

router.delete('/:jobId', async (req, res, next) => {
  try {
    await pool.query('DELETE FROM saved_jobs WHERE user_id=$1 AND job_id=$2', [req.user.sub, req.params.jobId]);
    res.json({ saved: false });
  } catch (error) { next(error); }
});

export default router;
