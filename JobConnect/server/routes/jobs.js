import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { q, location, company, employment_type, sort = 'newest', page = 1, limit = 12 } = req.query;
    const offset = (Math.max(Number(page), 1) - 1) * Math.min(Math.max(Number(limit), 1), 50);
    const conditions = ["source = 'internal'", "status = 'active'", '(expires_at IS NULL OR expires_at > NOW())'];
    const values = [];
    const add = (value) => { values.push(value); return `$${values.length}`; };
    if (q) conditions.push(`(title ILIKE ${add(`%${q}%`)} OR description ILIKE ${add(`%${q}%`)})`);
    if (location) conditions.push(`location ILIKE ${add(`%${location}%`)}`);
    if (company) conditions.push(`company_name ILIKE ${add(`%${company}%`)}`);
    if (employment_type) conditions.push(`employment_type = ${add(employment_type)}`);
    const order = sort === 'oldest' ? 'posted_at ASC NULLS LAST' : 'posted_at DESC NULLS LAST';
    const list = await pool.query(
      `SELECT * FROM jobs WHERE ${conditions.join(' AND ')} ORDER BY ${order} LIMIT ${Math.min(Math.max(Number(limit), 1), 50)} OFFSET ${offset}`,
      values,
    );
    const count = await pool.query(
      `SELECT COUNT(*)::int AS total FROM jobs WHERE ${conditions.join(' AND ')}`,
      values,
    );
    res.json({ jobs: list.rows, pagination: { page: Number(page), limit: Number(limit), total: count.rows[0].total } });
  } catch (error) {
    next(error);
  }
});

router.get('/mine', authenticate, authorize('recruiter', 'admin'), async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM jobs WHERE recruiter_id=$1 AND source=$2 ORDER BY created_at DESC',
      [req.user.sub, 'internal'],
    );
    res.json({ jobs: result.rows });
  } catch (error) {
    next(error);
  }
});



router.post('/', authenticate, authorize('recruiter', 'admin'), async (req, res, next) => {
  try {
    const { title, company_name, location, description, employment_type, salary_min, salary_max, currency, apply_url, expires_at, category, work_mode } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'title and description are required' });
    const normalizeNumber = (value) => {
      if (value === '' || value === null || value === undefined) return null;
      const number = Number(value);
      return Number.isFinite(number) ? number : null;
    };
    const normalizedSalaryMin = normalizeNumber(salary_min);
    const normalizedSalaryMax = normalizeNumber(salary_max);
    if (normalizedSalaryMin !== null && normalizedSalaryMax !== null && normalizedSalaryMax < normalizedSalaryMin) {
      return res.status(400).json({ message: 'Maximum salary cannot be lower than minimum salary' });
    }
    let employerName = company_name;
    if (req.user.role === 'recruiter') {
      const profile = await pool.query('SELECT company_name FROM recruiter_profiles WHERE user_id=$1', [req.user.sub]);
      employerName = employerName || profile.rows[0]?.company_name;
    }
    const result = await pool.query(
      `INSERT INTO jobs (recruiter_id, source, title, company_name, location, description, employment_type, salary_min, salary_max, currency, apply_url, posted_at, expires_at, category, work_mode)
       VALUES ($1, 'internal', $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), $11, $12, $13) RETURNING *`,
      [req.user.sub, title, employerName, location, description, employment_type, normalizedSalaryMin, normalizedSalaryMax, currency || 'INR', apply_url, expires_at || null, category, work_mode],
    );
    res.status(201).json({ job: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM jobs WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ message: 'Job not found' });
    res.json({ job: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authenticate, authorize('recruiter', 'admin'), async (req, res, next) => {
  try {
    const fields = ['title', 'company_name', 'location', 'description', 'employment_type', 'salary_min', 'salary_max', 'currency', 'apply_url', 'expires_at', 'category', 'work_mode', 'status'];
    const entries = fields.filter((field) => Object.hasOwn(req.body, field));
    if (!entries.length) return res.status(400).json({ message: 'No supported fields supplied' });
    const set = entries.map((field, index) => `${field} = $${index + 1}`).join(', ');
    const values = entries.map((field) => req.body[field]);
    const idParameter = values.length + 1;
    values.push(req.params.id);
    const ownership = req.user.role === 'recruiter'
      ? ` AND recruiter_id = $${values.length + 1}`
      : '';
    if (req.user.role === 'recruiter') values.push(req.user.sub);
    const result = await pool.query(
      `UPDATE jobs SET ${set}, updated_at = NOW() WHERE id = $${idParameter}${ownership} RETURNING *`,
      values,
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Job not found' });
    res.json({ job: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
