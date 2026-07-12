import React, { useState } from 'react';
import logoImg from './assets/logo.png'; // Imports the image dynamically
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false); // Manages dark theme state

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    // Applies HTML data attribute for CSS to snap themes instantly
    document.documentElement.setAttribute('data-theme', nextTheme ? 'dark' : 'light');
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    window.location.reload(); // Instantly triggers browser page re-initialization 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a PDF file first!");
      return;
    }

    setLoading(true);
    setResult(null);
    setError('');

    // Prepare the multi-part file data for FastAPI
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("https://resume-analyzer-backend-qeph.onrender.com/", {
        method: "POST",
        body: formData, // Browser automatically sets correct multi-part headers
      });

      const resData = await response.json();

      if (resData.status === "success") {
        setResult(resData.data);
      } else {
        setError(resData.message || "Analysis failed. Check backend terminal.");
      }
    } catch (err) {
      console.error(err);
      setError("Cannot connect to Python backend. Is your Uvicorn server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* 🚀 Sticky Top Purple Header */}
      <header className="sticky-header">
        <a href="/" onClick={handleLogoClick} className="logo-clickable">
          {/* <span className="logo-icon">🚀</span>
          <span>ATS_PRO</span> */}
          <div className="logo-circle-wrapper">
            <img src={logoImg} alt="Analyzer Pro" className="logo-img" />
          </div>
        </a>

        <div className="header-title-container">
          <h1 className="header-title">AI Resume Analyzer</h1>
        </div>

        {/* Top-Right Toggle Button */}
        <button onClick={toggleTheme} className="theme-toggle-btn">
          {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </header>

      {/* Main Container */}
      <main className="main-layout">
        <p className="subtitle">Optimize your resume against modern corporate tracking algorithms</p>

        {/* Upload Card */}
        <div className="upload-card">
          <form onSubmit={handleSubmit}>
            <div className="file-dropzone" onClick={() => document.getElementById('resume-upload').click()}>
              <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileChange} 
                style={{ display: 'none' }}
                id="resume-upload"
              />
              <span className="file-label">
                {file ? `📄 ${file.name}` : "📁 Click here to select your resume PDF"}
              </span>
            </div>
            
            {error && <p className="error-message">{error}</p>}

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? "Analyzing Resume Content..." : "Analyze Now"}
            </button>
          </form>
        </div>

        {/* 📊 Row Grid Panel Matrix (Displays Side-by-Side Flex Layout) */}
        {result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            
            {/* Top Row: Score on Left, Summary on Right */}
            <div className="results-row">
              <div className="left-block">
                <div className="dashboard-card score-flex-box">
                  <h3 style={{ margin: '0', color: 'var(--text-secondary)' }}>ATS Match Rating</h3>
                  <div className="score-circle">
                    <span className="score-num">{result.ats_score}</span>
                    <span className="score-max">/100</span>
                  </div>
                </div>
              </div>
              
              <div className="right-block">
                <div className="dashboard-card">
                  <h3 className="card-title">Executive Summary</h3>
                  <p className="card-text">{result.summary}</p>
                </div>
              </div>
            </div>

            {/* Bottom Row: Strengths on Left, Weaknesses on Right */}
            <div className="results-row">
              <div className="left-block">
                <div className="dashboard-card">
                  <h3 className="card-title green-border" style={{ color: '#16a34a' }}>Key Strengths</h3>
                  <ul className="feedback-list">
                    {Array.isArray(result.strengths) ? (
                      result.strengths.map((str, idx) => <li key={idx} className="list-item-ok">✅ {str}</li>)
                    ) : (
                      <li className="list-item-ok">✅ {result.strengths}</li>
                    )}
                  </ul>
                </div>
              </div>
              
              <div className="right-block">
                <div className="dashboard-card">
                  <h3 className="card-title red-border" style={{ color: '#dc2626' }}>Identified Gaps & Weaknesses</h3>
                  <ul className="feedback-list">
                    {Array.isArray(result.weaknesses) ? (
                      result.weaknesses.map((weak, idx) => <li key={idx} className="list-item-ok">❌ {weak}</li>)
                    ) : (
                      <li className="list-item-ok">❌ {result.weaknesses}</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;
