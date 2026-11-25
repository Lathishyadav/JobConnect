export function filterAndSortJobs(jobs, employmentType, sort) {
  const selectedType = employmentType.toLowerCase().replace(/[_-]/g, ' ');
  return jobs.filter((job) => {
    if (!selectedType) return true;
    const actualType = (job.employment_type || '').toLowerCase().replace(/[_-]/g, ' ');
    return actualType.includes(selectedType);
  }).sort((a, b) => {
    const aDate = new Date(a.posted_at || a.created_at || 0).getTime();
    const bDate = new Date(b.posted_at || b.created_at || 0).getTime();
    return sort === 'oldest' ? aDate - bDate : bDate - aDate;
  });
}
