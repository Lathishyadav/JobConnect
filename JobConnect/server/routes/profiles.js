import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/me', async (req, res, next) => {
  try {
    if (req.user.role === 'job_seeker') {
      const result = await pool.query('SELECT * FROM job_seeker_profiles WHERE user_id=$1', [req.user.sub]);
      return res.json({ profile: result.rows[0] || null });
    }
    if (req.user.role === 'recruiter') {
      const result = await pool.query('SELECT * FROM recruiter_profiles WHERE user_id=$1', [req.user.sub]);
      return res.json({ profile: result.rows[0] || null });
    }
    res.json({ profile: null });
  } catch (error) { next(error); }
});

router.patch('/me', async (req, res, next) => {
  try {
    if (req.user.role === 'job_seeker') {
      const { phone, location, skills, resumeUrl, experienceYears } = req.body;
      const result = await pool.query(
        `UPDATE job_seeker_profiles SET phone=$1, location=$2, skills=$3, resume_url=$4, experience_years=$5
         WHERE user_id=$6 RETURNING *`,
        [phone, location, Array.isArray(skills) ? skills : null, resumeUrl, experienceYears, req.user.sub],
      );
      return res.json({ profile: result.rows[0] });
    }
    if (req.user.role === 'recruiter') {
      const { companyName, companyWebsite, companyDescription } = req.body;
      const result = await pool.query(
        `UPDATE recruiter_profiles SET company_name=$1, company_website=$2, company_description=$3
         WHERE user_id=$4 RETURNING *`,
        [companyName, companyWebsite, companyDescription, req.user.sub],
      );
      return res.json({ profile: result.rows[0] });
    }
    res.status(403).json({ message: 'Profiles are not available for this role' });
  } catch (error) { next(error); }
});

export default router;
