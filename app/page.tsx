"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { FiUploadCloud, FiFileText, FiX, FiBriefcase, FiZap, FiLoader, FiCheckCircle, FiAlertTriangle, FiAlertCircle, FiTrendingUp } from "react-icons/fi";
import styles from "./page.module.css";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
  });

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
  };

  const handleAnalyze = async () => {
    if (!file || !jobDescription.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const parseRes = await fetch("/api/parse", {
        method: "POST",
        body: formData,
      });
      
      if (!parseRes.ok) throw new Error("Failed to parse file");
      const { text } = await parseRes.json();
      
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: text, jobDescription }),
      });
      
      if (!analyzeRes.ok) throw new Error("Analysis failed");
      const data = await analyzeRes.json();
      setResults(data);
      
    } catch (error) {
      console.error(error);
      alert("An error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColorClass = (score: number, prefix: 'text' | 'stroke') => {
    if (score >= 80) return styles[`${prefix}Green`];
    if (score >= 50) return styles[`${prefix}Yellow`];
    return styles[`${prefix}Red`];
  };

  return (
    <main className={styles.main}>
      <div className={styles.background}>
        <div className={styles.glow1}></div>
        <div className={styles.glow2}></div>
      </div>

      <header className={styles.header}>
        <div className={styles.logo}>
          <FiZap className={styles.logoIcon} />
          <span>The Resume <span className="gradient-text">ATS</span></span>
        </div>
      </header>

      <div className={styles.content}>
        <motion.div 
          className={styles.hero}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1>Is your resume <span className="gradient-text">ATS-Ready?</span></h1>
          <p>
            Upload your resume and paste a job description. Our AI will analyze your fit, 
            score your resume, and provide actionable feedback to help you land the interview.
          </p>
        </motion.div>

        {!results ? (
          <motion.div 
            className={styles.grid}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Upload Panel */}
            <div className={`${styles.panel} ${styles.glassPanel}`}>
              <h2 className={styles.panelTitle}>
                <FiFileText className={styles.panelIcon} />
                Upload Resume
              </h2>
              
              {!file ? (
                <div 
                  {...getRootProps()} 
                  className={`${styles.uploadArea} ${isDragActive ? styles.uploadAreaActive : ""}`}
                >
                  <input {...getInputProps()} />
                  <FiUploadCloud className={styles.uploadIcon} />
                  <p className={styles.uploadText}>
                    {isDragActive ? "Drop the file here" : "Drag & drop your resume here"}
                  </p>
                  <p className={styles.uploadSubtext}>Supports PDF and DOCX</p>
                </div>
              ) : (
                <motion.div 
                  className={styles.fileCard}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className={styles.fileInfo}>
                    <FiFileText className={styles.fileIcon} />
                    <span>{file.name}</span>
                  </div>
                  <button className={styles.removeButton} onClick={removeFile}>
                    <FiX />
                  </button>
                </motion.div>
              )}
            </div>

            {/* Job Description Panel */}
            <div className={`${styles.panel} ${styles.glassPanel}`}>
              <h2 className={styles.panelTitle}>
                <FiBriefcase className={styles.panelIcon} />
                Job Description
              </h2>
              <div className={styles.textareaWrapper}>
                <textarea 
                  className={styles.textarea}
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>
            </div>
          </motion.div>
        ) : (
          <div className={styles.resultsContainer}>
            {/* Score Header */}
            <div className={styles.scoreHeader}>
              <div className={styles.gaugeContainer}>
                <svg viewBox="0 0 100 100" className={styles.gaugeCircle}>
                  <circle cx="50" cy="50" r="45" className={styles.gaugeBackground} />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="45" 
                    className={`${styles.gaugeProgress} ${getScoreColorClass(results.score, 'stroke')}`}
                    strokeDasharray={`${(results.score / 100) * 283} 283`}
                  />
                </svg>
                <div className={styles.scoreTextContainer}>
                  <span className={`${styles.scoreValue} ${getScoreColorClass(results.score, 'text')}`}>
                    {results.score}%
                  </span>
                  <span className={styles.scoreLabel}>ATS Score</span>
                </div>
              </div>

              <div className={styles.likelihood}>
                <span className={styles.likelihoodLabel}>Pass Likelihood:</span>
                <span className={`${styles.likelihoodValue} ${
                  results.passLikelihood === 'High' ? styles.textGreen : 
                  results.passLikelihood === 'Medium' ? styles.textYellow : styles.textRed
                }`}>
                  {results.passLikelihood}
                </span>
              </div>
            </div>

            <div className={styles.feedbackGrid}>
              {/* Keywords */}
              <div className={styles.feedbackCard}>
                <h3><FiZap className={styles.panelIcon}/> Keyword Analysis</h3>
                
                <h4 style={{marginTop: '0.5rem', color: 'var(--text-secondary)'}}>Matched</h4>
                <div className={styles.keywordPills}>
                  {results.matchedKeywords.map((kw: string, i: number) => (
                    <span key={i} className={`${styles.pill} ${styles.pillMatched}`}>{kw}</span>
                  ))}
                </div>

                <h4 style={{marginTop: '1rem', color: 'var(--text-secondary)'}}>Missing</h4>
                <div className={styles.keywordPills}>
                  {results.missingKeywords.map((kw: string, i: number) => (
                    <span key={i} className={`${styles.pill} ${styles.pillMissing}`}>{kw}</span>
                  ))}
                </div>
              </div>

              {/* Sections Feedback */}
              <div className={styles.feedbackCard}>
                <h3><FiFileText className={styles.panelIcon}/> Section Feedback</h3>
                <ul className={styles.issueList}>
                  <li className={styles.issueItem}>
                    <FiCheckCircle className={styles.textGreen} style={{marginTop: '4px'}}/>
                    <div>
                      <strong>Skills:</strong> <span style={{color: 'var(--text-secondary)'}}>{results.sections.skills}</span>
                    </div>
                  </li>
                  <li className={styles.issueItem}>
                    <FiCheckCircle className={styles.textGreen} style={{marginTop: '4px'}}/>
                    <div>
                      <strong>Experience:</strong> <span style={{color: 'var(--text-secondary)'}}>{results.sections.experience}</span>
                    </div>
                  </li>
                  <li className={styles.issueItem}>
                    <FiCheckCircle className={styles.textGreen} style={{marginTop: '4px'}}/>
                    <div>
                      <strong>Education:</strong> <span style={{color: 'var(--text-secondary)'}}>{results.sections.education}</span>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Issues */}
              <div className={styles.feedbackCard}>
                <h3><FiAlertCircle className={styles.textRed}/> Issues Found</h3>
                <ul className={styles.issueList}>
                  {results.issues.map((issue: string, i: number) => (
                    <li key={i} className={styles.issueItem}>
                      <FiAlertTriangle className={styles.issueIcon}/>
                      <span style={{color: 'var(--text-secondary)'}}>{issue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Suggestions */}
              <div className={styles.feedbackCard}>
                <h3><FiTrendingUp className={styles.textGreen}/> Suggestions for Improvement</h3>
                <ul className={styles.issueList}>
                  {results.suggestions.map((suggestion: string, i: number) => (
                    <li key={i} className={styles.suggestionItem}>
                      <span style={{color: 'var(--text-primary)'}}>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button onClick={() => setResults(null)} className={styles.actionButton} style={{marginTop: '1rem'}}>
              Scan Another Resume
            </button>
          </div>
        )}

        {!results && (
          <motion.button 
            className={styles.actionButton}
            onClick={handleAnalyze}
            disabled={!file || !jobDescription.trim() || isAnalyzing}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {isAnalyzing ? (
              <>
                <FiLoader className={styles.loader} /> Analyzing...
              </>
            ) : (
              "Analyze Resume"
            )}
          </motion.button>
        )}
      </div>
    </main>
  );
}
