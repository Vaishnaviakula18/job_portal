import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getUser, clearUser } from '../auth';
import '../Dashboard.css';

// --- SAMPLE DATA (replace with real data once the backend stores profiles and applications) ---
const SAMPLE_PROFILE = {
    college: "ABC Engineering College",
    location: "Hyderabad, IN",
    resumeStatus: "Updated (Oct 2025)",
};

const SAMPLE_APPLIED_JOBS = [
    { id: 501, title: "Backend Node.js Intern", company: "SecureTech", appliedDate: "2025-10-15", status: "Under Review" },
    { id: 502, title: "UX/UI Design Trainee", company: "Creative Minds", appliedDate: "2025-09-28", status: "Interview Scheduled" },
];
// --- END SAMPLE DATA ---

const Dashboard = () => {
    const [user, setUser] = useState(getUser());
    const [showAppliedJobs, setShowAppliedJobs] = useState(false);

    const firstName = user?.name ? user.name.split(' ')[0] : null;

    const handleLogout = () => {
        clearUser();
        setUser(null);
    };

    return (
        <div className="dashboard-page">

            {/* -------------------- HEADER (Top Bar) -------------------- */}
            <header className="dashboard-header-container">
                <div className="dashboard-header-left">
                    <h1 className="text-3xl font-bold">
                        {firstName ? `Welcome Back, ${firstName}! 👋` : 'Welcome to AI Job Portal! 👋'}
                    </h1>
                    <p className="subtitle">Your personalized job search hub.</p>
                </div>

                <div className="dashboard-header-right">
                    {/* Login / Register, or Logout when signed in */}
                    <div className="auth-buttons">
                        {user ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="auth-btn login-btn"
                                style={{ cursor: 'pointer', fontSize: 'inherit' }}
                            >
                                Logout
                            </button>
                        ) : (
                            <>
                                <Link to="/login" className="auth-btn login-btn">Login</Link>
                                <Link to="/register" className="auth-btn register-btn">Register</Link>
                            </>
                        )}
                    </div>

                    {/* Profile Card (sample data) */}
                    <section className="dashboard-card profile-card">
                        <h2 className="card-title">My Profile Summary</h2>
                        <div className="profile-details">
                            <p><strong>🎓 College:</strong> {SAMPLE_PROFILE.college}</p>
                            <p><strong>📍 Location:</strong> {SAMPLE_PROFILE.location}</p>
                            <p><strong>📄 Resume:</strong> <span className={`status-${SAMPLE_PROFILE.resumeStatus.includes('Updated') ? 'ok' : 'pending'}`}>{SAMPLE_PROFILE.resumeStatus}</span></p>
                        </div>
                    </section>
                </div>
            </header>

            <main className="dashboard-grid">
                {/* -------------------- A. QUICK ACTION LINKS -------------------- */}
                <section className="dashboard-card action-links-card">
                    <h2 className="card-title">Quick Actions</h2>
                    <div className="action-links">
                        <Link to="/recommendations" className="action-btn recommend">
                            🌟 Recommendations For You
                        </Link>
                        <Link to="/jobs/search" className="action-btn search">
                            🔍 Search All Jobs
                        </Link>
                        <Link to="/resume-maker" className="action-btn upload">
                            📝 Build Your Resume
                        </Link>
                    </div>
                </section>

                {/* -------------------- B. APPLIED JOBS HISTORY (sample data) -------------------- */}
                <section className="dashboard-card applied-jobs-container full-width">
                    <div className="flex-header">
                        <h2 className="card-title mb-0">
                            Previously Applied Jobs ({SAMPLE_APPLIED_JOBS.length})
                        </h2>
                        <button
                            onClick={() => setShowAppliedJobs(!showAppliedJobs)}
                            className="toggle-btn"
                        >
                            {showAppliedJobs ? 'Hide History ▲' : 'Show History ▼'}
                        </button>
                    </div>

                    {showAppliedJobs && (
                        <div className="applied-jobs-list mt-3">
                            {SAMPLE_APPLIED_JOBS.length > 0 ? (
                                SAMPLE_APPLIED_JOBS.map(job => (
                                    <div key={job.id} className="applied-job-item">
                                        <div className="job-info">
                                            <div className="job-title">{job.title} at {job.company}</div>
                                            <div className="job-date">Applied on: {job.appliedDate}</div>
                                        </div>
                                        <div className={`job-status status-${job.status.toLowerCase().replace(' ', '-')}`}>
                                            {job.status}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 p-4">
                                    You haven't applied to any jobs yet!
                                </p>
                            )}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default Dashboard;
