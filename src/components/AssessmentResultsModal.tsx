import type { AssessmentResults } from '../types/patient';

interface AssessmentResultsProps {
  results: AssessmentResults | null;
  onClose: () => void;
}

export function AssessmentResultsModal({ results, onClose }: AssessmentResultsProps) {
  if (!results) return null;

  const getStatusColor = (status: string) => {
    if (status === 'PASS') return '#4caf50';
    if (status === 'FAIL') return '#f44336';
    return '#ff9800';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Assessment Results</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="results-summary">
          <div className="score-circle" style={{ borderColor: getStatusColor(results.status) }}>
            <div className="score-value">{results.percentage}%</div>
            <div className="score-status">{results.status}</div>
          </div>
          <div className="score-details">
            <p><strong>Total Score:</strong> {results.score.toFixed(2)}/100</p>
            <p><strong>Attempt:</strong> {results.attempt_number} of 3</p>
            <p><strong>Remaining Attempts:</strong> {results.remaining_attempts}</p>
            {results.is_personal_best && <p className="personal-best">🏆 Personal Best!</p>}
          </div>
        </div>

        <div className="breakdown-section">
          <h3>Category Breakdown</h3>
          
          <div className="category-result">
            <h4>High-Risk Patients</h4>
            <div className="category-stats">
              <span>Score: {results.breakdown.high_risk.score}/{results.breakdown.high_risk.max}</span>
              <span>Matches: {results.breakdown.high_risk.matches}/{results.breakdown.high_risk.correct}</span>
              <span>Submitted: {results.breakdown.high_risk.submitted}</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${(results.breakdown.high_risk.score / results.breakdown.high_risk.max) * 100}%` 
                }}
              />
            </div>
          </div>

          <div className="category-result">
            <h4>Fever Patients</h4>
            <div className="category-stats">
              <span>Score: {results.breakdown.fever.score}/{results.breakdown.fever.max}</span>
              <span>Matches: {results.breakdown.fever.matches}/{results.breakdown.fever.correct}</span>
              <span>Submitted: {results.breakdown.fever.submitted}</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${(results.breakdown.fever.score / results.breakdown.fever.max) * 100}%` 
                }}
              />
            </div>
          </div>

          <div className="category-result">
            <h4>Data Quality Issues</h4>
            <div className="category-stats">
              <span>Score: {results.breakdown.data_quality.score}/{results.breakdown.data_quality.max}</span>
              <span>Matches: {results.breakdown.data_quality.matches}/{results.breakdown.data_quality.correct}</span>
              <span>Submitted: {results.breakdown.data_quality.submitted}</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${(results.breakdown.data_quality.score / results.breakdown.data_quality.max) * 100}%` 
                }}
              />
            </div>
          </div>
        </div>

        <div className="feedback-section">
          {results.feedback.strengths.length > 0 && (
            <div className="strengths">
              <h4>Strengths</h4>
              <ul>
                {results.feedback.strengths.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>
          )}

          {results.feedback.issues.length > 0 && (
            <div className="issues">
              <h4>Areas for Improvement</h4>
              <ul>
                {results.feedback.issues.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {results.can_resubmit && (
          <div className="resubmit-notice">
            You can resubmit your assessment to improve your score!
          </div>
        )}
      </div>
    </div>
  );
}
