import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Papa from 'papaparse';
import axios from 'axios';
import '../SearchJobs.css';

const DEFAULT_FILTERS = { keyword: '', location: '', stipend_min: '', duration: 'All' };

// "₹20,000" -> 20000 and "6 Months" -> 6 (first number in the text, 0 if none)
const firstNumber = (text) => {
  const match = String(text || '').replace(/,/g, '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

const SearchJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState(DEFAULT_FILTERS); // what is typed in the form
  const [applied, setApplied] = useState(DEFAULT_FILTERS); // what the list is filtered by

  // --- Load jobs from the CSV in the public folder ---
  useEffect(() => {
    let cancelled = false;

    const loadJobs = async () => {
      try {
        const response = await axios.get(`${process.env.PUBLIC_URL || ''}/jobs_data.csv`);
        const parsed = Papa.parse(response.data, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header) => header.trim(),
        });

        if (!parsed.data || parsed.data.length === 0) {
          if (!cancelled) setError('No job data found in the CSV file.');
          return;
        }

        const cleaned = parsed.data.map((job, index) => ({
          id: job.id || `job-${index + 1}`,
          title: job.title?.trim() || 'Untitled Position',
          company: job.company?.trim() || 'Unknown Company',
          location: job.location?.trim() || 'Location Not Specified',
          career_path: job.career_path?.trim() || 'General',
          duration: job.duration?.trim() || 'Not Specified',
          stipend: job.stipend?.trim() || 'Not Mentioned',
          stipend_value: firstNumber(job.stipend),
          months: firstNumber(job.duration),
          required_skills: job.required_skills?.trim() || '',
        }));

        if (!cancelled) setJobs(cleaned);
      } catch (err) {
        console.error('Error loading CSV:', err);
        if (!cancelled) setError(`Failed to load job data: ${err.message}`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadJobs();
    return () => { cancelled = true; };
  }, []);

  // --- Filtering ---
  const filteredJobs = useMemo(() => {
    const keyword = applied.keyword.trim().toLowerCase();
    const location = applied.location.trim().toLowerCase();
    const minStipend = Number(applied.stipend_min) || 0;

    return jobs.filter((job) => {
      const keywordMatch =
        keyword === '' ||
        job.title.toLowerCase().includes(keyword) ||
        job.company.toLowerCase().includes(keyword) ||
        job.required_skills.toLowerCase().includes(keyword) ||
        job.career_path.toLowerCase().includes(keyword);

      const locationMatch = location === '' || job.location.toLowerCase().includes(location);
      const stipendMatch = job.stipend_value >= minStipend;

      const durationMatch =
        applied.duration === 'All' ||
        (applied.duration === 'Short' && job.months > 0 && job.months <= 4) ||
        (applied.duration === 'Long' && job.months >= 5);

      return keywordMatch && locationMatch && stipendMatch && durationMatch;
    });
  }, [jobs, applied]);

  // --- Handlers ---
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearchClick = (e) => {
    e.preventDefault();
    setApplied(filters);
  };

  return (
    <div className="search-jobs-layout">
      {/* Left Sidebar */}
      <div className="filters-sidebar">
        <Link to="/" className="back-link">
          ← Back to Dashboard
        </Link>
        <h2>Job Filters</h2>

        <form onSubmit={handleSearchClick}>
          <div className="filter-group">
            <label htmlFor="keyword">Keyword / Role</label>
            <input
              type="text"
              id="keyword"
              name="keyword"
              placeholder="e.g., Python, Marketing"
              value={filters.keyword}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              placeholder="e.g., Hyderabad, Remote"
              value={filters.location}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="stipend_min">Min. Stipend (₹)</label>
            <input
              type="number"
              min="0"
              id="stipend_min"
              name="stipend_min"
              placeholder="e.g., 10000"
              value={filters.stipend_min}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="duration">Duration</label>
            <select
              id="duration"
              name="duration"
              value={filters.duration}
              onChange={handleFilterChange}
            >
              <option value="All">Any duration</option>
              <option value="Short">Short (up to 4 months)</option>
              <option value="Long">Long (5+ months)</option>
            </select>
          </div>

          <button type="submit" className="apply-btn w-full mt-4">
            Search Jobs
          </button>
        </form>
      </div>

      {/* Right Column: Listings */}
      <div className="job-listings">
        <h1>Available Job Listings ({filteredJobs.length})</h1>

        {error && <div className="status-message error">{error}</div>}

        {loading ? (
          <div className="text-center p-10 text-gray-600">
            Loading job data...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center p-10 bg-gray-50 rounded-lg text-gray-600">
            No jobs found matching your criteria. Try different filters.
          </div>
        ) : (
          <div className="results-list">
            {filteredJobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="card-header">
                  <h3>{job.title}</h3>
                  <div className="company">
                    {job.company} • {job.location}
                  </div>
                </div>

                <p className="details">{job.career_path}</p>

                <div className="meta-info text-gray-500 text-sm mb-3">
                  <span className="badge">Duration: {job.duration}</span>
                  <span className="badge">Stipend: {job.stipend}</span>
                </div>

                <div className="skills">
                  {job.required_skills
                    .split(',')
                    .filter((s) => s.trim())
                    .slice(0, 5)
                    .map((s, idx) => (
                      <span key={`${job.id}-skill-${idx}`} className="badge">
                        {s.trim()}
                      </span>
                    ))}
                </div>

                <button
                  type="button"
                  className="apply-btn"
                  disabled
                  title="Applications are not available in this demo yet"
                  style={{ opacity: 0.6, cursor: 'not-allowed' }}
                >
                  Apply (coming soon)
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchJobs;
