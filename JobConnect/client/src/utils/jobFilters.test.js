import { describe, expect, it } from 'vitest';
import { filterAndSortJobs } from './jobFilters.js';

describe('filterAndSortJobs', () => {
  const jobs = [
    { id: 'new', employment_type: 'Full-time', posted_at: '2026-03-01T00:00:00Z' },
    { id: 'contract', employment_type: 'contract', posted_at: '2026-01-01T00:00:00Z' },
    { id: 'old', employment_type: 'full_time', posted_at: '2025-12-01T00:00:00Z' },
  ];

  it('filters equivalent job-type spellings and sorts newest first', () => {
    expect(filterAndSortJobs(jobs, 'Full-time', 'newest').map((job) => job.id)).toEqual(['new', 'old']);
  });

  it('supports oldest-first ordering without filtering', () => {
    expect(filterAndSortJobs(jobs, '', 'oldest').map((job) => job.id)).toEqual(['old', 'contract', 'new']);
  });
});
