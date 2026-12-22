import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

const DashboardLink = () => (
    <Link
        to="/"
        className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1"
    >
        <span className="text-xl">←</span>
        <span>Back to Dashboard</span>
    </Link>
);

const MatchBar = ({ percentage }) => {
    const confColor = (p) => {
        if (p >= 80) return 'bg-green-600';
        if (p >= 50) return 'bg-yellow-500';
        return 'bg-red-500';
    };
    return (
        <div className="match-percentage mt-2">
            <div className="label text-sm font-medium text-gray-700">Match Percentage: {percentage}%</div>
            <div className="bar bg-gray-200 rounded-full h-2 w-full overflow-hidden">
                <div
                    className={`fill h-full rounded-full ${confColor(percentage)}`}
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
};

const renderRecommendationCard = (item, index) => {
    const matchPercentage = Math.round(item.match_percentage || 0);
    const skills = item.required_skills ? item.required_skills.split(',').map(s => s.trim()) : [];
    const matched = item.matched_skills || [];
    const isTop = index === 0 && matchPercentage >= 80;

    return (
        <article
            key={item.id}
            className={`intern-card flex justify-between border ${isTop ? 'top border-2 border-[#4a90e2] bg-blue-50' : 'border-gray-200 bg-white'} p-4 rounded-xl mb-4 transition duration-200 hover:shadow-lg`}
        >
            <div className="card-left flex-grow">
                <div className="logo-wrap flex items-center mb-2">
                    <div className="logo w-12 h-12 bg-[#4a90e2] text-white flex items-center justify-center font-semibold text-xl rounded-full mr-4">
                        {item.company ? item.company.charAt(0) : 'J'}
                    </div>
                    {isTop && <div className="star text-[#e67e22] font-semibold text-lg">⭐ Best Match</div>}
                </div>

                <div className="main">
                    <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                    <p className="company text-gray-600 mb-1">{item.company} • {item.location}</p>
                    <div className="meta text-sm text-gray-500">
                        {item.duration && <span className="badge bg-gray-200 px-2 py-0.5 rounded mr-2">{item.duration}</span>}
                        <span className="badge bg-gray-200 px-2 py-0.5 rounded">{item.stipend || 'Stipend TBD'}</span>
                    </div>
                    <p className="why text-sm italic text-gray-500 my-2">
                        {matched.length > 0
                            ? <>Matches your skills: <strong>{matched.join(', ')}</strong></>
                            : <>Matches your interests or preferred location</>}
                    </p>
                    <div className="career-path text-sm text-[#4a90e2] font-medium">
                        Next Step: <strong>{item.career_path || 'Future Role TBD'}</strong>
                    </div>
                </div>
            </div>

            <div className="card-right text-right flex flex-col justify-between items-end">
                <div className="skills mb-3">
                    {skills.slice(0, 3).map((s, idx) => (
                        <span
                            key={idx}
                            className={`chip inline-block px-2 py-1 text-xs rounded-full m-0.5 ${matched.includes(s) ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}
                        >
                            {s}
                        </span>
                    ))}
                    {skills.length > 3 && <span className="chip inline-block bg-gray-100 text-gray-500 px-2 py-1 text-xs rounded-full m-0.5">+{skills.length - 3}</span>}
                </div>
                <div className="flex flex-col items-end w-full">
                    <MatchBar percentage={matchPercentage} />
                    {item.apply_link ? (
                        <a
                            href={item.apply_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn apply bg-[#4a90e2] text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm mt-3 transition duration-150 w-full text-center"
                        >
                            Apply Now
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            title="Applications are not available in this demo yet"
                            className="btn apply bg-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm mt-3 w-full cursor-not-allowed"
                        >
                            Apply (coming soon)
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
};

const Recommendations = () => {
    const [formData, setFormData] = useState({
        name: '',
        college_name: '',
        college_area: '',
        skills: '',
        interests: '',
        preferred_location: '',
        stipend_expected: '',
        resume: null,
    });

    const [recommendedJobs, setRecommendedJobs] = useState([]);
    const [resumeSkills, setResumeSkills] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: files ? files[0] || null : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setRecommendedJobs([]);
        setResumeSkills([]);

        const data = new FormData();
        for (const key in formData) {
            if (formData[key] !== null && formData[key] !== '') {
                data.append(key, formData[key]);
            }
        }

        try {
            // axios sets the multipart header (with its boundary) by itself
            const res = await axios.post(`${API_URL}/api/recommend`, data);
            const { results = [], resume_skills = [] } = res.data;

            setResumeSkills(resume_skills);
            if (results.length > 0) {
                setRecommendedJobs(results);
            } else {
                setError("No strong matches found. Try different skills, another location, or a lower expected stipend.");
            }
        } catch (err) {
            console.error("API Error:", err);
            setError(err.response?.data?.error || "Failed to connect to the recommender backend. Is it running?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f4f7fa] p-8">

            <header className="flex justify-between items-center mb-6 pb-3 border-b border-gray-300">
                <DashboardLink />
                <div className="header text-center p-4 bg-[#4a90e2] text-white rounded-lg shadow-md">
                    <h1 className="text-2xl font-bold">Internship Recommendation Portal</h1>
                    <p className="font-light text-sm">Fill your details → Get top 5 matches ✨</p>
                </div>
                <div className="w-32"></div>
            </header>

            <main className="container max-w-5xl mx-auto">

                {/* --- Form Section --- */}
                <section className="card form-card bg-white rounded-xl shadow-lg mb-6 p-6 border-t-6 border-[#4a90e2]">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Your Profile</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-grid grid grid-cols-1 md:grid-cols-2 gap-6">

                            <input className="p-3 border rounded" type="text" name="name" placeholder="Name" required onChange={handleChange} />
                            <input className="p-3 border rounded" type="text" name="college_name" placeholder="College" onChange={handleChange} />
                            <input className="p-3 border rounded" type="text" name="skills" placeholder="Skills: Python, SQL..." onChange={handleChange} />
                            <input className="p-3 border rounded" type="text" name="interests" placeholder="Interests: AI, Web Dev..." onChange={handleChange} />
                            <input className="p-3 border rounded" type="text" name="preferred_location" placeholder="Preferred location: Remote, Hyderabad..." onChange={handleChange} />
                            <input className="p-3 border rounded" type="number" min="0" name="stipend_expected" placeholder="Minimum stipend (₹)" onChange={handleChange} />

                            <div className="col-span-2">
                                <label className="block text-sm text-gray-600 mb-1">
                                    Resume (optional, PDF, DOCX or TXT): we find the skills in it and use them for matching
                                </label>
                                <input className="p-3 border rounded w-full" type="file" name="resume" accept=".pdf,.docx,.txt" onChange={handleChange} />
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="mt-6 bg-blue-500 text-white px-5 py-3 rounded-lg disabled:opacity-60">
                            {loading ? "Processing..." : "Get Recommendations"}
                        </button>
                    </form>
                </section>

                {/* --- Results --- */}
                <section className="bg-white p-6 rounded-xl shadow-lg border-t-6 border-green-500">
                    <h2 className="text-2xl font-semibold mb-4">Top Recommendations</h2>

                    {error && <p className="text-red-500 bg-red-100 p-3 rounded">{error}</p>}

                    {resumeSkills.length > 0 && (
                        <p className="text-sm text-gray-600 mb-4">
                            Skills found in your resume: <strong>{resumeSkills.join(', ')}</strong>
                        </p>
                    )}

                    {loading && <p className="text-gray-500 text-center p-5">Analyzing... 🔍</p>}

                    {recommendedJobs.length > 0 && recommendedJobs.map((job, i) => renderRecommendationCard(job, i))}
                </section>
            </main>
        </div>
    );
};

export default Recommendations;
