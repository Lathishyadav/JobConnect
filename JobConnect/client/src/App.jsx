import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Bookmark, BriefcaseBusiness, Eye, EyeOff, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { filterAndSortJobs } from './utils/jobFilters.js';
import './App.css';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use((config) => {
  const session = JSON.parse(localStorage.getItem('jobconnect_session') || 'null');
  if (session?.accessToken) config.headers.Authorization = `Bearer ${session.accessToken}`;
  return config;
});

function Shell({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('jobconnect_theme') === 'dark');
  const session = JSON.parse(localStorage.getItem('jobconnect_session') || 'null');
  const navigate = useNavigate();
  const toggleTheme = () => {
    setDark((value) => {
      localStorage.setItem('jobconnect_theme', value ? 'light' : 'dark');
      return !value;
    });
  };
  const logout = () => {
    localStorage.removeItem('jobconnect_session');
    navigate('/login');
  };
  return (
    <div className={dark ? 'app dark' : 'app'}>
      <header className="topbar">
        <Link className="brand" to="/">Job<span>Connect</span></Link>
        <nav>
          <Link to="/jobs">Find jobs</Link>
          <Link to="/jobs">Companies</Link>
          {session?.user && <Link to={`/${session.user.role.replace('_', '-')}`}>Dashboard</Link>}
          {!session?.user && <Link to="/login">Login</Link>}
          {!session?.user && <Link className="primary" to="/register">Register</Link>}
          {session?.user && <button className="text-button" onClick={logout}>Logout</button>}
          <button className="theme" aria-label="Toggle theme" onClick={toggleTheme}>{dark ? '☀' : '☾'}</button>
        </nav>
      </header>
      {children}
    </div>
  );
}

function Home() {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  useEffect(() => { api.get('/jobs?limit=6').then(({ data }) => setJobs(data.jobs)).catch(() => setJobs([])); }, []);
  const search = (event) => {
    event.preventDefault();
    navigate(`/jobs?q=${encodeURIComponent(keyword)}&location=${encodeURIComponent(location)}`);
  };
  const categories = [
    ['Technology', '12.8k jobs'],
    ['Marketing', '4.2k jobs'],
    ['Finance', '3.6k jobs'],
    ['Design', '2.9k jobs'],
    ['Healthcare', '5.1k jobs'],
    ['Operations', '6.4k jobs'],
  ];
  return (
    <main>
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-copy">
            <p className="eyebrow"><span></span> Your career starts here</p>
            <h1>Discover work that <em>moves you forward.</em></h1>
            <p>Search openings from growing companies and find an opportunity that fits your skills.</p>
            <form className="hero-search" onSubmit={search}>
              <label><span>What</span><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Job title or keyword" /></label>
              <label><span>Where</span><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or remote" /></label>
              <button type="submit">Search jobs</button>
            </form>
            <div className="popular"><b>Popular:</b> Software Engineer, Designer, Sales</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="portrait-card"><div className="portrait">JC</div><div><b>Dream role found</b><span>Application matched</span></div></div>
            <div className="floating-badge badge-one">32k+ Jobs</div>
            <div className="floating-badge badge-two"><b>98%</b><span>Match score</span></div>
          </div>
        </div>
      </section>
      <section className="stats-strip">
        <div><b>32,000+</b><span>Open positions</span></div>
        <div><b>8,500+</b><span>Hiring companies</span></div>
        <div><b>1.2M</b><span>Candidate profiles</span></div>
        <div><b>4.9/5</b><span>Community rating</span></div>
      </section>
      <section className="jobs-section">
        <div className="section-heading"><div><p className="eyebrow">Explore careers</p><h2>Browse by category</h2></div><Link to="/jobs">View all categories →</Link></div>
        <div className="category-grid">
          {categories.map(([name, count]) => <button key={name} onClick={() => navigate(`/jobs?q=${encodeURIComponent(name)}`)}><strong>{name}</strong><span>{count}</span><i>→</i></button>)}
        </div>
      </section>
      <section className="jobs-section">
        <div className="section-heading"><div><p className="eyebrow">Fresh opportunities</p><h2>Latest jobs</h2></div><Link to="/jobs">View all jobs →</Link></div>
        <div className="job-grid">
          {jobs.map((job) => <JobCard key={job.id} job={job} />)}
          {!jobs.length && <p className="empty">No internal jobs published yet.</p>}
        </div>
      </section>
      <section className="employer-banner">
        <div><p className="eyebrow">For employers</p><h2>Build a team that builds the future.</h2><p>Publish your vacancies and connect with motivated candidates.</p></div>
        <Link className="cta" to="/register">Post a job</Link>
      </section>
      <section className="how-section">
        <div className="section-heading centered"><div><p className="eyebrow">How it works</p><h2>Easy steps to get your dream job</h2></div></div>
        <div className="how-grid">
          <article><div className="how-icon">01</div><h3>Create an account</h3><p>Build your candidate or recruiter profile in minutes.</p></article>
          <article><div className="how-icon">02</div><h3>Complete your profile</h3><p>Add your skills, experience, location, and resume.</p></article>
          <article><div className="how-icon">03</div><h3>Search for jobs</h3><p>Explore internal openings and trusted external listings.</p></article>
          <article><div className="how-icon">04</div><h3>Apply for roles</h3><p>Submit applications and track every status change.</p></article>
        </div>
      </section>
      <footer className="site-footer">
        <div><Link className="brand footer-brand" to="/">Job<span>Connect</span></Link><p>One platform for candidates, recruiters, and better career decisions.</p></div>
        <div><b>Explore</b><Link to="/jobs">Find jobs</Link><Link to="/jobs">Browse companies</Link></div>
        <div><b>Account</b><Link to="/login">Sign in</Link><Link to="/register">Create account</Link></div>
      </footer>
    </main>
  );
}

function JobCard({ job, showSave = false }) {
  const session = JSON.parse(localStorage.getItem('jobconnect_session') || 'null');
  const canSave = !session?.user || session.user.role === 'job_seeker';
  const [saved, setSaved] = useState(() => new Set(JSON.parse(localStorage.getItem('jobconnect_saved_ids') || '[]')).has(job.id));
  useEffect(() => {
    const syncSavedState = () => setSaved(new Set(JSON.parse(localStorage.getItem('jobconnect_saved_ids') || '[]')).has(job.id));
    window.addEventListener('jobconnect:saved-jobs-changed', syncSavedState);
    return () => window.removeEventListener('jobconnect:saved-jobs-changed', syncSavedState);
  }, [job.id]);
  const onSave = async () => {
    if (!session?.user) {
      window.location.assign('/login');
      return;
    }
    if (session.user.role !== 'job_seeker') return;
    const savedIds = new Set(JSON.parse(localStorage.getItem('jobconnect_saved_ids') || '[]'));
    try {
      const wasSaved = savedIds.has(job.id);
      if (wasSaved) {
        await api.delete(`/saved-jobs/${job.id}`);
        savedIds.delete(job.id);
      } else {
        await api.put(`/saved-jobs/${job.id}`);
        savedIds.add(job.id);
      }
      localStorage.setItem('jobconnect_saved_ids', JSON.stringify([...savedIds]));
      setSaved(!wasSaved);
      window.dispatchEvent(new Event('jobconnect:saved-jobs-changed'));
    } catch (error) {
      window.dispatchEvent(new CustomEvent('jobconnect:save-error', {
        detail: error.response?.data?.message || 'Unable to update saved jobs. Please try again.',
      }));
    }
  };
  return (
    <article className="job-card">
      <div className="company-mark">{(job.company_name || 'JC').slice(0, 2).toUpperCase()}</div>
      <div>
        <span className="source">{job.source}</span>
        <h3>{job.title}</h3>
        <p>{job.company_name || 'Confidential'} · {job.location || 'Remote'}</p>
        {job.employment_type && <small>{job.employment_type}</small>}
      </div>
      <div className="job-card-actions">
        {job.source === 'internal' ? <Link to={`/jobs/${job.id}`}>View</Link> : <a href={job.apply_url} target="_blank" rel="noreferrer">Apply</a>}
        {showSave && job.source === 'internal' && canSave && <button className={saved ? 'save-job saved' : 'save-job'} type="button" onClick={onSave} aria-label={saved ? 'Remove saved job' : 'Save job'} title={saved ? 'Remove saved job' : 'Save job'}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button>}
      </div>
    </article>
  );
}

function Jobs() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [employmentType, setEmploymentType] = useState('');
  const [sort, setSort] = useState('newest');
  const [criteria, setCriteria] = useState({ query: searchParams.get('q') || '', location: searchParams.get('location') || '', employmentType: '', sort: 'newest' });
  const [refreshKey, setRefreshKey] = useState(0);
  const [internal, setInternal] = useState([]);
  const [external, setExternal] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const session = JSON.parse(localStorage.getItem('jobconnect_session') || 'null');
  const role = session?.user?.role;
  const search = (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    setCriteria({ query, location, employmentType, sort });
    setRefreshKey((key) => key + 1);
  };
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const [internalResult, externalResult] = await Promise.all([
          api.get('/jobs', { params: { q: criteria.query, location: criteria.location, employment_type: criteria.employmentType, sort: criteria.sort } }),
          api.get('/external-jobs', { params: { q: criteria.query, location: criteria.location } }),
        ]);
        setInternal(internalResult.data.jobs || []);
        setExternal(externalResult.data.jobs || []);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to load jobs. Please try again.');
        setInternal([]);
        setExternal([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [criteria, refreshKey]);
  useEffect(() => {
    if (role === 'job_seeker') {
      api.get('/saved-jobs').then(({ data }) => {
        localStorage.setItem('jobconnect_saved_ids', JSON.stringify((data.jobs || []).map((job) => job.id)));
        window.dispatchEvent(new Event('jobconnect:saved-jobs-changed'));
      }).catch((requestError) => setSaveMessage(requestError.response?.data?.message || 'Unable to load saved jobs.'));
    }
    const onSaveError = (event) => setSaveMessage(event.detail);
    const onSavedJobsChanged = () => setSaveMessage('Saved jobs updated.');
    window.addEventListener('jobconnect:save-error', onSaveError);
    window.addEventListener('jobconnect:saved-jobs-changed', onSavedJobsChanged);
    return () => {
      window.removeEventListener('jobconnect:save-error', onSaveError);
      window.removeEventListener('jobconnect:saved-jobs-changed', onSavedJobsChanged);
    };
  }, [role]);
  const matchingJobs = filterAndSortJobs([...internal, ...external], criteria.employmentType, criteria.sort);
  return (
    <main className="page jobs-page">
      <h1>Explore jobs</h1>
      <form className="search-bar" onSubmit={search}>
        <input aria-label="Job title or keyword" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Job title or keyword" />
        <input aria-label="City or location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City or location" />
        <label className="filter-field"><span>Job type</span><select aria-label="Job type" value={employmentType} onChange={(event) => setEmploymentType(event.target.value)}><option value="">All job types</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>
        <label className="filter-field"><span>Sort by</span><select aria-label="Sort by" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
        <button className="cta" type="submit">Search</button>
      </form>
      {saveMessage && <p className="notice" role="status">{saveMessage}</p>}
      {error && <p className="notice error" role="alert">{error}</p>}
      <p className="results-count">{loading ? 'Searching jobs…' : `${matchingJobs.length} ${matchingJobs.length === 1 ? 'job' : 'jobs'} found`}</p>
      <div className="job-grid full">
        {matchingJobs.map((job) => <JobCard key={`${job.source}-${job.id || job.external_id}`} job={job} showSave />)}
        {!loading && !error && !matchingJobs.length && <p className="empty">No jobs found. Try a broader search.</p>}
      </div>
      {session?.user?.role === 'job_seeker' && <p className="save-hint">Use the bookmark icon to keep jobs in your saved list.</p>}
    </main>
  );
}

function JobDetails() {
  const id = window.location.pathname.split('/').pop();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { api.get(`/jobs/${id}`).then(({ data }) => setJob(data.job)).catch(() => setJob(null)).finally(() => setLoading(false)); }, [id]);
  const apply = async () => {
    setSubmitting(true);
    setMessage('');
    try {
      await api.post('/applications', { jobId: id, coverLetter });
      setMessage('Application submitted.');
    } catch (error) { setMessage(error.response?.data?.message || 'Unable to apply. Please try again.'); }
    finally { setSubmitting(false); }
  };
  if (loading) return <main className="page"><p className="empty">Loading job details…</p></main>;
  if (!job) return <main className="page"><p className="empty">Job not found.</p></main>;
  return (
    <main className="page detail-page">
      <article>
        <span className="source">{job.source}</span>
        <h1>{job.title}</h1>
        <p className="subtitle">{job.company_name} · {job.location}</p>
        <div className="job-facts"><span>{job.employment_type || 'Employment type not specified'}</span><span>{job.work_mode || 'Work mode not specified'}</span>{job.salary_min && <span>{job.currency || 'INR'} {Number(job.salary_min).toLocaleString()}{job.salary_max ? ` – ${Number(job.salary_max).toLocaleString()}` : '+'}</span>}</div>
        <h2>Description</h2><p>{job.description}</p>
        <label className="cover-letter-field">Cover letter <span>Optional — introduce yourself to the employer.</span><textarea value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} placeholder="Why are you a great fit for this role?" /></label>
        <button className="cta" onClick={apply} disabled={submitting}>{submitting ? 'Submitting…' : 'Apply now'}</button>
        {message && <p className="notice">{message}</p>}
      </article>
    </main>
  );
}

function Auth({ mode }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'job_seeker', companyName: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, form);
      localStorage.setItem('jobconnect_session', JSON.stringify(data));
      navigate(`/${data.user.role.replace('_', '-')}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to continue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-panel">
          <Link className="auth-brand" to="/"><span className="auth-brand-mark"><BriefcaseBusiness size={19} /></span>Job<span>Connect</span></Link>
          <div className="auth-form-content">
            <p className="auth-kicker">{isRegister ? 'Your next chapter starts here' : 'Welcome back to JobConnect'}</p>
            <h1>{isRegister ? 'Create your account' : 'Sign in to your account'}</h1>
            <p className="auth-subtitle">{isRegister ? 'Join a community where great careers and great teams meet.' : 'Pick up where you left off and keep moving forward.'}</p>
            <div className="auth-mode-tabs" role="tablist" aria-label="Account action">
              <Link role="tab" aria-selected={!isRegister} className={!isRegister ? 'selected' : ''} to="/login">Sign in</Link>
              <Link role="tab" aria-selected={isRegister} className={isRegister ? 'selected' : ''} to="/register">Create account</Link>
            </div>
            <form className="auth-card" onSubmit={submit}>
              {isRegister && (
                <>
                  <fieldset className="role-picker">
                    <legend>I want to</legend>
                    <button type="button" className={form.role === 'job_seeker' ? 'role-option active' : 'role-option'} onClick={() => setForm({ ...form, role: 'job_seeker' })}>
                      <span className="role-icon"><BriefcaseBusiness size={18} /></span><span><b>Find a job</b><small>I'm looking for work</small></span>
                    </button>
                    <button type="button" className={form.role === 'recruiter' ? 'role-option active' : 'role-option'} onClick={() => setForm({ ...form, role: 'recruiter' })}>
                      <span className="role-icon"><Sparkles size={18} /></span><span><b>Hire talent</b><small>I'm hiring for a team</small></span>
                    </button>
                  </fieldset>
                  <label className="auth-field">Full name
                    <input required autoComplete="name" placeholder="e.g. Alex Morgan" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                  </label>
                  {form.role === 'recruiter' && <label className="auth-field">Company name
                    <input required autoComplete="organization" placeholder="Your company" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                  </label>}
                </>
              )}
              <label className="auth-field">Email address
                <input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>
              <label className="auth-field">Password
                <span className="password-input">
                  <input required type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 8 : undefined} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                </span>
              </label>
              {error && <p className="notice error" role="alert">{error}</p>}
              <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : isRegister ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></button>
              <p className="auth-legal"><ShieldCheck size={15} /> Your information is protected and never shared.</p>
            </form>
          </div>
          <p className="auth-copyright">© 2026 JobConnect · Find work that works for you</p>
        </section>
        <aside className="auth-visual">
          <div className="auth-visual-glass">
            <span className="visual-tag"><Sparkles size={14} /> A better way to work</span>
            <h2>{isRegister ? 'The right opportunity can change everything.' : 'Your next great opportunity is closer than you think.'}</h2>
            <p>Discover meaningful roles, connect with growing teams, and take your next step with confidence.</p>
            <div className="visual-proof"><span><MapPin size={16} /> Opportunities everywhere</span><span><ShieldCheck size={16} /> Built around your goals</span></div>
          </div>
          <div className="visual-bottom"><span className="visual-dot"></span> Find your place. Make your move.</div>
        </aside>
      </div>
    </main>
  );
}

function Dashboard({ role }) {
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [adminStats, setAdminStats] = useState({ users: 0, jobs: 0, applications: 0 });
  const [jobForm, setJobForm] = useState({ title: '', location: '', employment_type: 'Full-time', work_mode: 'Remote', category: 'Technology', description: '', salary_min: '', salary_max: '' });
  const [notice, setNotice] = useState('');
  const refreshRecruiterJobs = () => api.get('/jobs/mine').then(({ data }) => setJobs(data.jobs)).catch(() => setJobs([]));
  const refreshSavedJobs = () => api.get('/saved-jobs').then(({ data }) => {
    setSavedJobs(data.jobs || []);
    localStorage.setItem('jobconnect_saved_ids', JSON.stringify((data.jobs || []).map((job) => job.id)));
  }).catch((error) => setNotice(error.response?.data?.message || 'Unable to load saved jobs.'));
  useEffect(() => {
    if (role === 'job-seeker') api.get('/applications/mine').then(({ data }) => setApplications(data.applications)).catch(() => setApplications([]));
    if (role === 'job-seeker') refreshSavedJobs();
    if (role === 'recruiter') refreshRecruiterJobs();
    if (role === 'admin') api.get('/admin/stats').then(({ data }) => setAdminStats(data.stats)).catch(() => setAdminStats({ users: 0, jobs: 0, applications: 0 }));
    const onSavedJobsChanged = () => {
      if (role === 'job-seeker') refreshSavedJobs();
    };
    window.addEventListener('jobconnect:saved-jobs-changed', onSavedJobsChanged);
    return () => window.removeEventListener('jobconnect:saved-jobs-changed', onSavedJobsChanged);
  }, [role]);
  const removeSavedJob = async (jobId) => {
    try {
      await api.delete(`/saved-jobs/${jobId}`);
      setSavedJobs((current) => current.filter((job) => job.id !== jobId));
      const savedIds = new Set(JSON.parse(localStorage.getItem('jobconnect_saved_ids') || '[]'));
      savedIds.delete(jobId);
      localStorage.setItem('jobconnect_saved_ids', JSON.stringify([...savedIds]));
    } catch (error) {
      setNotice(error.response?.data?.message || 'Unable to remove the saved job.');
    }
  };
  const postJob = async (event) => {
    event.preventDefault();
    setNotice('');
    try {
      await api.post('/jobs', jobForm);
      setNotice('Job published successfully.');
      setJobForm({ title: '', location: '', employment_type: 'Full-time', work_mode: 'Remote', category: 'Technology', description: '', salary_min: '', salary_max: '' });
      refreshRecruiterJobs();
    } catch (error) { setNotice(error.response?.data?.message || 'Unable to publish job'); }
  };
  return (
    <main className="page dashboard">
      <aside><h2>{role === 'job-seeker' ? 'Job seeker' : role === 'recruiter' ? 'Recruiter' : 'Administrator'}</h2><Link to={`/${role}`}>Overview</Link><Link to="/jobs">Browse jobs</Link>{role === 'job-seeker' && <a href="#saved-jobs">Saved jobs</a>}</aside>
      <section>
        <h1>Dashboard</h1>
        {role === 'job-seeker' && <>
          <div className="dashboard-section-heading"><div><p className="eyebrow">Your job search</p><h2>Application tracker</h2></div><Link to="/jobs">Find more jobs →</Link></div>
          <div className="application-list">
            {applications.map((item) => {
              const status = (item.status || 'submitted').toLowerCase();
              const stages = ['submitted', 'under_review', 'shortlisted', 'interview', 'offered'];
              const stageIndex = stages.indexOf(status);
              return <article className="application-card" key={item.id}>
                <div className="application-topline"><div><h3>{item.title}</h3><p>{item.company_name} · {item.location || 'Location not specified'}</p></div><span className={`application-status ${status}`}>{status.replace(/_/g, ' ')}</span></div>
                <div className="application-progress" aria-label={`Application status: ${status.replace(/_/g, ' ')}`}>
                  {status === 'rejected' ? <p className="rejected-note">The employer has closed your application.</p> : stages.map((stage, index) => <span className={index <= stageIndex ? 'complete' : ''} key={stage}>{stage.replace(/_/g, ' ')}</span>)}
                </div>
                <small>Applied {item.applied_at ? new Date(item.applied_at).toLocaleDateString() : 'recently'}</small>
              </article>;
            })}
            {!applications.length && <div className="dashboard-empty"><p>You haven’t applied to any jobs yet.</p><Link className="cta" to="/jobs">Explore open jobs</Link></div>}
          </div>
          <div className="dashboard-section-heading saved-heading" id="saved-jobs"><div><p className="eyebrow">Shortlisted opportunities</p><h2>Saved jobs</h2></div><Link to="/jobs">Browse jobs →</Link></div>
          <div className="job-grid full saved-jobs-grid">
            {savedJobs.map((job) => <div className="saved-job-entry" key={job.id}><JobCard job={job} /><button className="remove-saved" type="button" onClick={() => removeSavedJob(job.id)}>Remove saved job</button></div>)}
            {!savedJobs.length && <p className="empty">No saved jobs yet. Bookmark interesting roles while browsing.</p>}
          </div>
          {notice && <p className="notice error" role="alert">{notice}</p>}
        </>}
        {role === 'recruiter' && <>
          <div className="dashboard-heading"><div><p className="eyebrow">Recruiter workspace</p><h1>Manage vacancies</h1></div></div>
          <form className="post-job-form" onSubmit={postJob}>
            <h2>Post a new job</h2>
            <div className="form-grid">
              <label>Job title<input required value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Senior React Developer" /></label>
              <label>Location<input value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} placeholder="Bangalore / Remote" /></label>
              <label>Category<select value={jobForm.category} onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}><option>Technology</option><option>Marketing</option><option>Finance</option><option>Design</option><option>Healthcare</option><option>Operations</option></select></label>
              <label>Work mode<select value={jobForm.work_mode} onChange={(e) => setJobForm({ ...jobForm, work_mode: e.target.value })}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
              <label>Employment type<select value={jobForm.employment_type} onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>
              <label>Minimum salary<input type="number" value={jobForm.salary_min} onChange={(e) => setJobForm({ ...jobForm, salary_min: e.target.value })} /></label>
            </div>
            <label>Job description<textarea required value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} placeholder="Describe responsibilities, requirements, and benefits..." /></label>
            {notice && <p className="notice">{notice}</p>}
            <button className="cta" type="submit">Publish job</button>
          </form>
          <h2>Published vacancies</h2><div className="job-grid full">{jobs.filter((job) => job.recruiter_id).map((job) => <JobCard key={job.id} job={job} />)}{!jobs.filter((job) => job.recruiter_id).length && <p className="empty">No vacancies published yet.</p>}</div>
        </>}
        {role === 'admin' && <><h1>Platform overview</h1><div className="stats"><article><strong>{adminStats.users}</strong><span>Registered users</span></article><article><strong>{adminStats.jobs}</strong><span>Moderated jobs</span></article><article><strong>{adminStats.applications}</strong><span>Applications</span></article></div></>}
      </section>
    </main>
  );
}

function Protected({ role, children }) {
  const session = JSON.parse(localStorage.getItem('jobconnect_session') || 'null');
  if (!session?.user) return <Navigate to="/login" replace />;
  if (role && session.user.role !== role) return <Navigate to={`/${session.user.role.replace('_', '-')}`} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/job-seeker" element={<Protected role="job_seeker"><Dashboard role="job-seeker" /></Protected>} />
          <Route path="/recruiter" element={<Protected role="recruiter"><Dashboard role="recruiter" /></Protected>} />
          <Route path="/admin" element={<Protected role="admin"><Dashboard role="admin" /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  );
}
