import { Router } from 'express';
import { searchExternalJobs } from '../services/externalJobs.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const jobs = await searchExternalJobs({
      q: req.query.q || '',
      location: req.query.location || '',
      page: req.query.page || 1,
    });
    res.json({ jobs, pagination: { page: Number(req.query.page || 1), total: jobs.length } });
  } catch (error) {
    next(error);
  }
});

export default router;
