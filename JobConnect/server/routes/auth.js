import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { env } from '../config/env.js';
import { accessToken, refreshToken, hashToken } from '../utils/tokens.js';

const router = Router();

async function issueRefreshToken(user) {
  const token = refreshToken(user);
  await pool.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, hashToken(token)],
  );
  return token;
}

router.post('/register', async (req, res, next) => {
  try {
    const { fullName, email, password, role = 'job_seeker', companyName } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ message: 'fullName, email and password are required' });
    if (!['job_seeker', 'recruiter'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    const passwordHash = await bcrypt.hash(password, 12);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const created = await client.query(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, role, is_active`,
        [fullName.trim(), email.trim().toLowerCase(), passwordHash, role],
      );
      const user = created.rows[0];
      if (role === 'job_seeker') {
        await client.query('INSERT INTO job_seeker_profiles (user_id) VALUES ($1)', [user.id]);
      } else {
        await client.query(
          'INSERT INTO recruiter_profiles (user_id, company_name) VALUES ($1, $2)',
          [user.id, companyName?.trim() || 'Independent Recruiter'],
        );
      }
      await client.query('COMMIT');
      const issuedRefreshToken = await issueRefreshToken(user);
      res.status(201).json({ user, accessToken: accessToken(user), refreshToken: issuedRefreshToken });
    } catch (error) {
      await client.query('ROLLBACK');
      if (error.code === '23505') return res.status(409).json({ message: 'Email is already registered' });
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query(
      'SELECT id, full_name, email, password_hash, role, is_active FROM users WHERE email = $1',
      [email?.trim().toLowerCase()],
    );
    const user = result.rows[0];
    if (!user || !user.is_active || !(await bcrypt.compare(password || '', user.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const issuedRefreshToken = await issueRefreshToken(user);
    res.json({
      user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role, is_active: user.is_active },
      accessToken: accessToken(user),
      refreshToken: issuedRefreshToken,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.body.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });
    const payload = jwt.verify(token, env.jwtRefreshSecret);
    const stored = await pool.query(
      'SELECT id, user_id FROM refresh_tokens WHERE token_hash = $1 AND expires_at > NOW() AND revoked_at IS NULL',
      [hashToken(token)],
    );
    if (!stored.rows[0]) {
      return res.status(401).json({ message: 'Refresh token revoked or expired' });
    }
    const result = await pool.query('SELECT id, full_name, email, role, is_active FROM users WHERE id = $1', [payload.sub]);
    const user = result.rows[0];
    if (!user?.is_active) return res.status(401).json({ message: 'Account inactive' });
    await pool.query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1', [stored.rows[0].id]);
    const issuedRefreshToken = await issueRefreshToken(user);
    res.json({ accessToken: accessToken(user), refreshToken: issuedRefreshToken });
  } catch (error) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
});

export default router;
