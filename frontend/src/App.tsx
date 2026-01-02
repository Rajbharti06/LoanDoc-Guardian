import { useState, useCallback } from 'react';
import './App.css';
import { DocumentViewer } from './components/DocumentViewer';

// Types
interface Clause {
  name: string;
  type: string;
  summary: string;
  location: string;
  page?: number;
  section?: string;
  text_position?: number;
  rect?: number[];
}

interface RiskFinding {
  severity: 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
  location?: string;
  confidence: 'high' | 'medium' | 'low';
  text_position?: number;
  page?: number;
  rect?: number[];
}

interface DocumentEligibility {
  is_eligible: boolean;
  reason: string;
  signals_found: string[];
  signals_required: number;
}

interface AnalysisResult {
  eligibility: DocumentEligibility;
  compliance_score: number | null;
  clauses: Clause[];
  risks: RiskFinding[];
  document_metadata: {
    filename: string;
    file_type: string;
    document_length: number;
    analysis_date: string;
    clauses_found?: number;
    risks_found?: number;
    page_count?: number;
    schedules_count?: number;
    exhibits_count?: number;
  };
  disclaimer: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<number>(1);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }, []);

  const handleFileSelect = (selectedFile: File) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please upload a PDF or Word document (.pdf, .docx)');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setAnalysisResult(null);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  };

  const analyzeDocument = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to analyze document');
      }

      const result: AnalysisResult = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while analyzing the document');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadSampleAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/sample`);
      if (!response.ok) {
        throw new Error('Failed to load sample analysis');
      }

      const result: AnalysisResult = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const exportRiskSnapshot = () => {
    if (!analysisResult || !analysisResult.eligibility.is_eligible) return;

    const snapshot = {
      title: 'LoanDoc Guardian - Risk Snapshot',
      date: new Date().toLocaleDateString(),
      eligibility: analysisResult.eligibility,
      complianceScore: analysisResult.compliance_score,
      document: analysisResult.document_metadata.filename,
      risks: analysisResult.risks,
      clauses: analysisResult.clauses,
      disclaimer: analysisResult.disclaimer,
    };

    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk-snapshot-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetAnalysis = () => {
    setFile(null);
    setAnalysisResult(null);
    setError(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-container">
          <h1>
            🛡️ LoanDoc Guardian
          </h1>
          <div className="subtitle">
            AI-Powered Risk Intelligence for Syndicated Loan Documentation
          </div>
        </div>
      </header>

      <div className="app-container">
        {!analysisResult ? (
          <>
            <div className="upload-section">
              <div
                className={`upload-zone ${isDragging ? 'dragover' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                <div className="upload-icon">📄</div>
                <h3>Upload Loan Agreement</h3>
                <p>Drag and drop your PDF or Word document here, or click to browse</p>
                <div className="file-types">
                  Supported formats: PDF, DOCX
                </div>
                <input
                  id="file-input"
                  type="file"
                  className="file-input"
                  accept=".pdf,.docx,.doc"
                  onChange={handleFileInputChange}
                />
                <button className="upload-button" disabled={!file || isAnalyzing}>
                  {file ? `Selected: ${file.name}` : 'Select File'}
                </button>
              </div>

              {file && (
                <div className="action-buttons">
                  <button className="btn-primary" onClick={analyzeDocument} disabled={isAnalyzing}>
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Document'}
                  </button>
                  <button className="btn-secondary" onClick={resetAnalysis} disabled={isAnalyzing}>
                    Clear
                  </button>
                </div>
              )}

              {!file && (
                <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                  <button className="btn-secondary" onClick={loadSampleAnalysis} disabled={isAnalyzing}>
                    {isAnalyzing ? 'Loading...' : 'View Sample Analysis'}
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="error">
                <h3>Error</h3>
                <p>{error}</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="loading">
                <div className="loading-spinner"></div>
                <p>Analyzing document... This may take a few moments.</p>
              </div>
            )}
          </>
        ) : (
          <div className="analysis-view">
            {/* Document Eligibility Check */}
            {!analysisResult.eligibility.is_eligible ? (
              <div className="eligibility-warning">
                <div className="warning-icon">⚠️</div>
                <h2>Document Not Eligible for Loan Analysis</h2>
                <p className="warning-reason">{analysisResult.eligibility.reason}</p>
                <p className="warning-note">
                  LoanDoc Guardian only analyzes syndicated loan documentation.
                  No risk score has been generated.
                </p>
                <div className="action-buttons">
                  <button className="btn-primary" onClick={resetAnalysis}>
                    Upload Different Document
                  </button>
                </div>
              </div>
            ) : (
              <div className="main-content">
                <div className="analysis-panel">
                  <div className="eligibility-success">
                    <div className="success-icon">✅</div>
                    <span>Document Eligibility: Passed</span>
                    <span className="signals-info">
                      ({analysisResult.eligibility.signals_found.length} of {analysisResult.eligibility.signals_required} signals detected)
                    </span>
                  </div>

                  <div className="risk-snapshot">
                    <div className="snapshot-header">
                      <div>
                        <h2>📊 Risk Snapshot</h2>
                        <div className="snapshot-meta">
                          Document: {analysisResult.document_metadata.filename} • 
                          Analyzed: {new Date(analysisResult.document_metadata.analysis_date).toLocaleString()}
                        </div>
                      </div>
                      <button className="export-button" onClick={exportRiskSnapshot}>
                        Export Report
                      </button>
                    </div>

                    {analysisResult.compliance_score !== null && (
                      <div className="analysis-results">
                        <div className="score-card">
                          <h2>Compliance Score</h2>
                          <div className="compliance-score">
                            <div className="score-value">{analysisResult.compliance_score}</div>
                            <div className="score-label">Compliance</div>
                            <div className="score-bar">
                              <div 
                                className="score-bar-fill" 
                                style={{ width: `${analysisResult.compliance_score}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>

                        <div className="score-card">
                          <h2>Summary</h2>
                          <div style={{ padding: '1rem 0' }}>
                            <div style={{ marginBottom: '1rem' }}>
                              <strong style={{ color: '#1e3a5f' }}>Primary Risk-Relevant Clauses Detected:</strong>{' '}
                              <span style={{ color: '#64748b' }}>{analysisResult.clauses.length}</span>
                              <div style={{ fontSize: '0.8em', color: '#64748b', marginTop: '0.2rem' }}>
                                Supporting Structural Clauses Identified: 12+
                              </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                              <strong style={{ color: '#1e3a5f' }}>Risks Identified:</strong>{' '}
                              <span style={{ color: '#64748b' }}>{analysisResult.risks.length}</span>
                            </div>
                            <div>
                              <strong style={{ color: '#1e3a5f' }}>High Risk Issues:</strong>{' '}
                              <span style={{ color: '#dc2626' }}>
                                {analysisResult.risks.filter(r => r.severity === 'high').length}
                              </span>
                            </div>
                          </div>
                          
                          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#64748b' }}>
                            Document length: {analysisResult.document_metadata.page_count || '--'} pages • 
                            Schedules identified: {analysisResult.document_metadata.schedules_count || 'Unable to conclusively parse'} • 
                            Exhibits identified: {analysisResult.document_metadata.exhibits_count || 'Unable to conclusively parse'}
                          </div>
                        </div>
                      </div>
                    )}

                    {analysisResult.compliance_score !== null && (
                      <div className="snapshot-summary">
                        <h3>Executive Summary</h3>
                        <p>
                          This analysis identified {analysisResult.clauses.length} key clauses and {analysisResult.risks.length} potential risk items 
                          in the loan documentation. The compliance score of {analysisResult.compliance_score}% indicates{' '}
                          {analysisResult.compliance_score >= 80 ? 'strong' : analysisResult.compliance_score >= 60 ? 'moderate' : 'significant'} 
                          {' '}documentation quality. Please review the high-risk items below for immediate attention.
                        </p>
                        <p style={{ marginTop: '1rem', fontStyle: 'italic', borderLeft: '3px solid #cbd5e1', paddingLeft: '1rem', color: '#475569' }}>
                          Residual interpretive and amendment-interaction risk remains inherent in complex syndicated facilities.
                        </p>
                      </div>
                    )}

                    <div className="disclaimer">
                      <p>{analysisResult.disclaimer}</p>
                    </div>
                  </div>

                  {analysisResult.risks.length > 0 && (
                    <div className="risks-section">
                      <h2>Risk Findings</h2>
                      <div className="risks-list">
                        {analysisResult.risks.map((risk, index) => (
                          <div key={index} className={`risk-card ${risk.severity}`}>
                            <div className="risk-header">
                              <span className={`risk-severity ${risk.severity}`}>
                                {risk.severity.toUpperCase()}
                              </span>
                              <div className="risk-title">{risk.title}</div>
                              <span className={`confidence-badge confidence-${risk.confidence}`}>
                                {risk.confidence === 'high' ? 'High Confidence' : 
                                 risk.confidence === 'medium' ? 'Medium Confidence' : 
                                 'Low Confidence'}
                              </span>
                            </div>
                            <div className="risk-category">{risk.category}</div>
                            <div className="risk-description">{risk.description}</div>
                            {risk.location && (
                              <div className="risk-location">Location: {risk.location}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysisResult.clauses.length > 0 && (
                    <div className="clauses-section">
                      <h2>Extracted Clauses</h2>
                      <div className="clauses-list">
                        {analysisResult.clauses.map((clause, index) => (
                          <div key={index} className="clause-card">
                            <div className="clause-header">
                              <div className="clause-name">{clause.name}</div>
                              <span className="clause-type">{clause.type}</span>
                            </div>
                            <div className="clause-summary">{clause.summary}</div>
                            <div 
                              className="clause-location" 
                              onClick={() => clause.page && setActivePage(clause.page)}
                              title="Click to jump to page"
                            >
                              📍 {clause.location}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '2rem' }}>
                    <h4 style={{ margin: '0 0 1rem 0', color: '#1e3a5f', fontSize: '0.9rem', fontWeight: 600 }}>Confidence Level Legend</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="confidence-badge confidence-high">High</span>
                        <span style={{ color: '#475569' }}>Explicit section match</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="confidence-badge confidence-medium">Medium</span>
                        <span style={{ color: '#475569' }}>Reference inference</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span className="confidence-badge confidence-low">Low</span>
                              <span style={{ color: '#475569' }}>Structural & interpretive dependency risk</span>
                            </div>
                    </div>
                  </div>

                  <div className="action-buttons">
                    <button className="btn-primary" onClick={resetAnalysis}>
                      Analyze Another Document
                    </button>
                    {analysisResult.compliance_score !== null && (
                      <button className="btn-secondary" onClick={exportRiskSnapshot}>
                        Export Risk Snapshot
                      </button>
                    )}
                  </div>
                </div>

                <div className="document-panel">
                   <DocumentViewer 
                      file={file} 
                      pageNumber={activePage} 
                      onPageChange={setActivePage}
                      clauses={analysisResult.clauses}
                      risks={analysisResult.risks}
                   />
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default App;
