import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, authorize('job_seeker'), async (req, res, next) => {
  try {
    const { jobId, resumeUrl, coverLetter } = req.body;
    if (!jobId) return res.status(400).json({ message: 'jobId is required' });
    const result = await pool.query(
      `INSERT INTO applications (job_id, applicant_id, resume_url, cover_letter)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (job_id, applicant_id) DO NOTHING
       RETURNING *`,
      [jobId, req.user.sub, resumeUrl, coverLetter],
    );
    if (!result.rows[0]) return res.status(409).json({ message: 'You have already applied to this job' });
    await pool.query(
      `INSERT INTO notifications (user_id, message)
       SELECT recruiter_id, 'New application submitted for ' || title FROM jobs WHERE id = $1`,
      [jobId],
    );
    res.status(201).json({ application: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/mine', authenticate, authorize('job_seeker'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.*, j.title, j.company_name, j.location
       FROM applications a JOIN jobs j ON j.id = a.job_id
       WHERE a.applicant_id = $1 ORDER BY a.applied_at DESC`,
      [req.user.sub],
    );
    res.json({ applications: result.rows });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', authenticate, authorize('recruiter', 'admin'), async (req, res, next) => {
  try {
    const allowed = ['submitted', 'under_review', 'shortlisted', 'interview', 'offered', 'rejected'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid application status' });
    const result = await pool.query(
      `UPDATE applications SET status = $1 WHERE id = $2
       RETURNING *`,
      [req.body.status, req.params.id],
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Application not found' });
    await pool.query(
      `INSERT INTO notifications (user_id, message)
       VALUES ($1, 'Your application status changed to ' || $2)`,
      [result.rows[0].applicant_id, req.body.status],
    );
    res.json({ application: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
