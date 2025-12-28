import { useState, useEffect } from 'react';
import { apiService } from './services/api';
import { assessAllPatients } from './utils/riskScoring';
import { PatientCard } from './components/PatientCard';
import { Statistics } from './components/Statistics';
import { AssessmentResultsModal } from './components/AssessmentResultsModal';
import type { Patient, PatientRiskAssessment, AssessmentResults } from './types/patient';
import './App.css';

function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assessments, setAssessments] = useState<PatientRiskAssessment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<AssessmentResults | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'high-risk' | 'fever' | 'data-issues'>('all');
  const apiKey = import.meta.env.VITE_API_KEY || '';

  // Auto-load patients on mount
  useEffect(() => {
    if (apiKey) {
      loadPatients();
    } else {
      setError('API key not configured. Please add VITE_API_KEY to your .env file');
    }
  }, []);

  const loadPatients = async () => {
    if (!apiKey || !apiKey.trim()) {
      setError('API key not configured. Please add VITE_API_KEY to your .env file');
      return;
    }

    console.log('Loading patients with API key:', apiKey.startsWith('ak_') ? '***' + apiKey.slice(-4) : 'INVALID FORMAT');
    setLoading(true);
    setError(null);
    try {
      const allPatients = await apiService.fetchAllPatients();
      console.log('✅ API returned:', allPatients.length, 'patients');
      
      // Check for duplicates
      const uniqueIds = new Set(allPatients.map(p => p.patient_id));
      console.log('✅ Unique patient IDs:', uniqueIds.size);
      
      if (uniqueIds.size !== allPatients.length) {
        console.warn('⚠️  WARNING: Duplicate patient IDs detected!');
      }
      
      setPatients(allPatients);

      const assessment = assessAllPatients(allPatients);
      console.log('✅ Assessments created:', assessment.assessments.length);
      setAssessments(assessment.assessments);
      
      // DEBUG: Log score distribution
      console.log('\n📊 SCORE DISTRIBUTION:');
      const scoreMap = new Map<number, number>();
      assessment.assessments.forEach(a => {
        scoreMap.set(a.scores.total, (scoreMap.get(a.scores.total) || 0) + 1);
      });
      Array.from(scoreMap.entries()).sort((a, b) => a[0] - b[0]).forEach(([score, count]) => {
        console.log(`Score ${score}: ${count} patients ${score >= 4 ? '⚠️ HIGH-RISK' : ''}`);
      });
      
      console.log('\n📋 HIGH-RISK SAMPLE (first 5):');
      assessment.assessments
        .filter(a => a.isHighRisk)
        .slice(0, 5)
        .forEach(a => {
          console.log(`${a.patient_id}: Total=${a.scores.total} (BP=${a.scores.bloodPressure} + Temp=${a.scores.temperature} + Age=${a.scores.age})`);
          console.log(`  BP: ${a.patient.blood_pressure}, Temp: ${a.patient.temperature}, Age: ${a.patient.age}`);
        });
    } catch (err) {
      console.error('Failed to load patients:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to load patients';
      setError(`Failed to load patients: ${errorMessage}. Please check your API key in .env file.`);
    } finally {
      setLoading(false);
    }
  };

  const submitAssessment = async () => {
    if (!apiKey || !apiKey.trim()) {
      setError('API key not configured. Please add VITE_API_KEY to your .env file');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const { highRiskPatients, feverPatients, dataQualityIssues } = assessAllPatients(patients);

      const response = await apiService.submitAssessment({
        high_risk_patients: highRiskPatients,
        fever_patients: feverPatients,
        data_quality_issues: dataQualityIssues,
      });

      setResults(response.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAssessments = assessments.filter((assessment) => {
    if (filterType === 'all') return true;
    if (filterType === 'high-risk') return assessment.isHighRisk;
    if (filterType === 'fever') return assessment.hasFever;
    if (filterType === 'data-issues') return assessment.hasDataQualityIssues;
    return true;
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1>🏥 DemoMed Healthcare - Patient Risk Assessment</h1>
        <p>Ksense Take-Home Challenge</p>
      </header>

      {loading && (
        <div className="loading-message">
          <div className="spinner"></div>
          <p>Loading patient data...</p>
          <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
            Loading ~50 patients (~30 seconds)...
          </p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {assessments.length > 0 && (
        <>
          <Statistics assessments={assessments} />

          <div className="controls">
            <div className="filters">
              <button
                className={filterType === 'all' ? 'active' : ''}
                onClick={() => setFilterType('all')}
              >
                All Patients ({assessments.length})
              </button>
              <button
                className={filterType === 'high-risk' ? 'active' : ''}
                onClick={() => setFilterType('high-risk')}
              >
                High Risk ({assessments.filter(a => a.isHighRisk).length})
              </button>
              <button
                className={filterType === 'fever' ? 'active' : ''}
                onClick={() => setFilterType('fever')}
              >
                Fever ({assessments.filter(a => a.hasFever).length})
              </button>
              <button
                className={filterType === 'data-issues' ? 'active' : ''}
                onClick={() => setFilterType('data-issues')}
              >
                Data Issues ({assessments.filter(a => a.hasDataQualityIssues).length})
              </button>
            </div>

            <button
              className="submit-btn"
              onClick={submitAssessment}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : '📤 Submit Assessment'}
            </button>
          </div>

          <div className="patients-grid">
            {filteredAssessments.map((assessment) => (
              <PatientCard key={assessment.patient_id} assessment={assessment} />
            ))}
          </div>
        </>
      )}

      {assessments.length === 0 && !loading && !error && (
        <div className="empty-state">
          <p>No patients loaded.</p>
          <button onClick={loadPatients}>Retry Loading</button>
        </div>
      )}

      <AssessmentResultsModal
        results={results}
        onClose={() => setResults(null)}
      />
    </div>
  );
}

export default App;
