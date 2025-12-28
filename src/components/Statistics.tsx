import type { PatientRiskAssessment } from '../types/patient';

interface StatisticsProps {
  assessments: PatientRiskAssessment[];
}

export function Statistics({ assessments }: StatisticsProps) {
  const totalPatients = assessments.length;
  const highRiskCount = assessments.filter(a => a.isHighRisk).length;
  const feverCount = assessments.filter(a => a.hasFever).length;
  const dataIssuesCount = assessments.filter(a => a.hasDataQualityIssues).length;

  const averageRiskScore = totalPatients > 0
    ? (assessments.reduce((sum, a) => sum + a.scores.total, 0) / totalPatients).toFixed(2)
    : '0.00';

  return (
    <div className="statistics">
      <div className="stat-card">
        <div className="stat-value">{totalPatients}</div>
        <div className="stat-label">Total Patients</div>
      </div>
      <div className="stat-card high-risk">
        <div className="stat-value">{highRiskCount}</div>
        <div className="stat-label">High Risk (≥4)</div>
        <div className="stat-percentage">
          {totalPatients > 0 ? ((highRiskCount / totalPatients) * 100).toFixed(1) : '0'}%
        </div>
      </div>
      <div className="stat-card fever">
        <div className="stat-value">{feverCount}</div>
        <div className="stat-label">Fever Patients</div>
        <div className="stat-percentage">
          {totalPatients > 0 ? ((feverCount / totalPatients) * 100).toFixed(1) : '0'}%
        </div>
      </div>
      <div className="stat-card data-issues">
        <div className="stat-value">{dataIssuesCount}</div>
        <div className="stat-label">Data Quality Issues</div>
        <div className="stat-percentage">
          {totalPatients > 0 ? ((dataIssuesCount / totalPatients) * 100).toFixed(1) : '0'}%
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-value">{averageRiskScore}</div>
        <div className="stat-label">Average Risk Score</div>
      </div>
    </div>
  );
}
