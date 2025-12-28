import type { PatientRiskAssessment } from '../types/patient';

interface PatientCardProps {
  assessment: PatientRiskAssessment;
}

export function PatientCard({ assessment }: PatientCardProps) {
  const { patient, scores, isHighRisk, hasFever, hasDataQualityIssues, issues } = assessment;

  const getRiskLevel = (score: number) => {
    if (score >= 6) return 'critical';
    if (score >= 4) return 'high';
    if (score >= 2) return 'medium';
    return 'low';
  };

  const riskLevel = getRiskLevel(scores.total);

  return (
    <div className={`patient-card risk-${riskLevel}`}>
      <div className="patient-header">
        <div className="patient-info">
          <h3>{patient.name}</h3>
          <span className="patient-id">{patient.patient_id}</span>
        </div>
        <div className="risk-badge">
          <span className="risk-score">{scores.total}</span>
          <span className="risk-label">Risk Score</span>
        </div>
      </div>

      <div className="patient-details">
        <div className="detail-row">
          <span className="label">Age:</span>
          <span className="value">{patient.age ?? 'N/A'}</span>
          <span className="score">+{scores.age}</span>
        </div>
        <div className="detail-row">
          <span className="label">Blood Pressure:</span>
          <span className="value">{patient.blood_pressure ?? 'N/A'}</span>
          <span className="score">+{scores.bloodPressure}</span>
        </div>
        <div className="detail-row">
          <span className="label">Temperature:</span>
          <span className="value">{patient.temperature ?? 'N/A'}°F</span>
          <span className="score">+{scores.temperature}</span>
        </div>
      </div>

      <div className="patient-flags">
        {isHighRisk && <span className="flag high-risk">⚠️ High Risk</span>}
        {hasFever && <span className="flag fever">🌡️ Fever</span>}
        {hasDataQualityIssues && <span className="flag data-issue">⚠️ Data Issues</span>}
      </div>

      {issues.length > 0 && (
        <div className="issues-list">
          <strong>Data Quality Issues:</strong>
          <ul>
            {issues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="patient-metadata">
        <span>Gender: {patient.gender}</span>
        <span>Visit: {patient.visit_date}</span>
      </div>
      <div className="patient-diagnosis">
        <strong>Diagnosis:</strong> {patient.diagnosis}
      </div>
    </div>
  );
}
