import axios from 'axios';
import pool from '../config/db.js';
import { env } from '../config/env.js';

const cache = new Map();

function normalizeGreenhouse(job, board) {
  return {
    external_id: `greenhouse:${job.id}`,
    source: 'greenhouse',
    title: job.title,
    company_name: board,
    location: job.location?.name || null,
    description: job.content || '',
    employment_type: null,
    apply_url: job.absolute_url,
    posted_at: job.updated_at || null,
  };
}

export async function searchExternalJobs({ q = '', location = '', page = 1 }) {
  const key = `${q}|${location}|${page}`;
  if (cache.has(key)) return cache.get(key);

  const results = [];
  if (env.adzunaAppId && env.adzunaAppKey) {
    try {
      const country = 'in';
      const response = await axios.get(`https://api.adzuna.com/v1/api/jobs/${country}/search/${page}`, {
        params: { app_id: env.adzunaAppId, app_key: env.adzunaAppKey, what: q, where: location, results_per_page: 20 },
        timeout: 8000,
      });
      for (const job of response.data.results || []) {
        results.push({
          external_id: `adzuna:${job.id}`,
          source: 'adzuna',
          title: job.title,
          company_name: job.company?.display_name || null,
          location: job.location?.display_name || null,
          description: job.description || '',
          employment_type: job.contract_time || null,
          salary_min: job.salary_min || null,
          salary_max: job.salary_max || null,
          currency: job.salary_currency || null,
          apply_url: job.redirect_url,
          posted_at: job.created || null,
        });
      }
    } catch (error) {
      console.error('Adzuna fetch failed:', error.message);
    }
  }

  for (const board of env.greenhouseBoardTokens) {
    try {
      const response = await axios.get(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs?content=true`, { timeout: 8000 });
      for (const job of response.data.jobs || []) {
        if (q && !`${job.title} ${job.content || ''}`.toLowerCase().includes(q.toLowerCase())) continue;
        if (location && !`${job.location?.name || ''}`.toLowerCase().includes(location.toLowerCase())) continue;
        results.push(normalizeGreenhouse(job, board));
      }
    } catch (error) {
      console.error(`Greenhouse board ${board} fetch failed:`, error.message);
    }
  }

  await Promise.all(results.map((job) => pool.query(
    `INSERT INTO jobs (external_id, source, title, company_name, location, description, employment_type, salary_min, salary_max, currency, apply_url, posted_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     ON CONFLICT (source, external_id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, updated_at = NOW()`,
    [job.external_id, job.source, job.title, job.company_name, job.location, job.description, job.employment_type, job.salary_min || null, job.salary_max || null, job.currency || null, job.apply_url, job.posted_at],
  )));

  cache.set(key, results);
  setTimeout(() => cache.delete(key), 10 * 60 * 1000);
  return results;
}
