import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, authorize('admin'));

router.get('/stats', async (_req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM jobs) AS jobs,
        (SELECT COUNT(*)::int FROM applications) AS applications
    `);
    res.json({ stats: result.rows[0] });
  } catch (error) { next(error); }
});

router.get('/users', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, role, is_active, created_at FROM users ORDER BY created_at DESC',
    );
    res.json({ users: result.rows });
  } catch (error) { next(error); }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    if (typeof req.body.isActive !== 'boolean') return res.status(400).json({ message: 'isActive must be boolean' });
    const result = await pool.query(
      'UPDATE users SET is_active=$1, updated_at=NOW() WHERE id=$2 AND role != $3 RETURNING id, full_name, email, role, is_active',
      [req.body.isActive, req.params.id, 'admin'],
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'User not found or cannot be modified' });
    res.json({ user: result.rows[0] });
  } catch (error) { next(error); }
});

export default router;
