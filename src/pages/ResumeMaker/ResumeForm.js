import React, { useState } from "react";
import { Link } from "react-router-dom";

const ResumeForm = () => {
  // --- Form State ---
  const [personal, setPersonal] = useState({ name: "", email: "", phone: "", location: "" });
  const [education, setEducation] = useState({ degree: "", college: "", year: "" });
  const [skills, setSkills] = useState("");
  const [savedResume, setSavedResume] = useState(null);

  // --- Handlers ---
  const handlePersonalChange = (e) => {
    setPersonal({ ...personal, [e.target.name]: e.target.value });
  };

  const handleEducationChange = (e) => {
    setEducation({ ...education, [e.target.name]: e.target.value });
  };

  const handleSkillsChange = (e) => setSkills(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSavedResume({ personal, education, skills });
    alert("Resume saved! Scroll down to see preview.");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-xl p-8">
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 font-medium">
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-center mb-6 mt-4">Build Your Resume</h1>

        {/* --- Resume Form --- */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={personal.name}
              onChange={handlePersonalChange}
              className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={personal.email}
              onChange={handlePersonalChange}
              className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={personal.phone}
              onChange={handlePersonalChange}
              className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              name="location"
              placeholder="Location"
              value={personal.location}
              onChange={handlePersonalChange}
              className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <input
              type="text"
              name="degree"
              placeholder="Degree"
              value={education.degree}
              onChange={handleEducationChange}
              className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              name="college"
              placeholder="College / University"
              value={education.college}
              onChange={handleEducationChange}
              className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <input
            type="text"
            name="year"
            placeholder="Graduation Year"
            value={education.year}
            onChange={handleEducationChange}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
          />

          <textarea
            name="skills"
            placeholder="Skills (comma separated)"
            value={skills}
            onChange={handleSkillsChange}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-indigo-500"
            rows={4}
          />

          <button
            type="submit"
            className="w-full py-3 px-6 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all"
          >
            Save Resume
          </button>
        </form>

        {/* --- Resume Preview --- */}
        {savedResume && (
          <div className="mt-12 p-6 bg-gray-100 rounded-xl shadow-inner">
            <h2 className="text-2xl font-bold mb-4 text-indigo-700">Resume Preview</h2>

            <div className="grid md:grid-cols-2 gap-6 mb-4">
              <div>
                <p><strong>Name:</strong> {savedResume.personal.name}</p>
                <p><strong>Email:</strong> {savedResume.personal.email}</p>
                <p><strong>Phone:</strong> {savedResume.personal.phone}</p>
                <p><strong>Location:</strong> {savedResume.personal.location}</p>
              </div>
              <div>
                <p><strong>Degree:</strong> {savedResume.education.degree}</p>
                <p><strong>College:</strong> {savedResume.education.college}</p>
                <p><strong>Graduation Year:</strong> {savedResume.education.year}</p>
                <p><strong>Skills:</strong> {savedResume.skills}</p>
              </div>
            </div>

            <p className="text-gray-600 mt-4">
              This is a live preview of your resume. You can scroll back up to edit and save again.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeForm;
