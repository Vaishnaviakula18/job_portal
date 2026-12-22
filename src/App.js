import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SearchJobs from './pages/SearchJobs';
import Recommendations from './pages/Recommendations';
import ResumeForm from './pages/ResumeMaker/ResumeForm';
import './index.css';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* The dashboard is the home page: http://localhost:3000/ */}
        <Route path="/" element={<Dashboard />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/jobs/search" element={<SearchJobs />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/resume-maker" element={<ResumeForm />} />

        {/* Any unknown address goes back to the dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
