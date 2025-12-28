// API Response Types
export interface Patient {
  patient_id: string;
  name: string;
  age: number | string | null;
  gender: string;
  blood_pressure: string | null;
  temperature: number | string | null;
  visit_date: string;
  diagnosis: string;
  medications: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ApiMetadata {
  timestamp: string;
  version: string;
  requestId: string;
}

export interface PatientsResponse {
  data: Patient[];
  pagination: PaginationInfo;
  metadata: ApiMetadata;
}

// Risk Scoring Types
export interface BloodPressureReading {
  systolic: number | null;
  diastolic: number | null;
}

export interface RiskScores {
  bloodPressure: number;
  temperature: number;
  age: number;
  total: number;
}

export interface PatientRiskAssessment {
  patient_id: string;
  patient: Patient;
  scores: RiskScores;
  isHighRisk: boolean;
  hasFever: boolean;
  hasDataQualityIssues: boolean;
  issues: string[];
}

// Assessment Submission Types
export interface AssessmentSubmission {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}

export interface AssessmentBreakdown {
  score: number;
  max: number;
  correct: number;
  submitted: number;
  matches: number;
}

export interface AssessmentResults {
  score: number;
  percentage: number;
  status: string;
  breakdown: {
    high_risk: AssessmentBreakdown;
    fever: AssessmentBreakdown;
    data_quality: AssessmentBreakdown;
  };
  feedback: {
    strengths: string[];
    issues: string[];
  };
  attempt_number: number;
  remaining_attempts: number;
  is_personal_best: boolean;
  can_resubmit: boolean;
}

export interface AssessmentResponse {
  success: boolean;
  message: string;
  results: AssessmentResults;
}
