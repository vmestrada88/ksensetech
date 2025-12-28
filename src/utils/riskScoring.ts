import type { Patient, BloodPressureReading, RiskScores, PatientRiskAssessment } from '../types/patient';

/**
 * Parse blood pressure string into systolic and diastolic values
 * Returns null for invalid or missing data
 */
export function parseBloodPressure(bp: string | null): BloodPressureReading {
  if (!bp || typeof bp !== 'string') {
    return { systolic: null, diastolic: null };
  }

  const parts = bp.split('/');
  if (parts.length !== 2) {
    return { systolic: null, diastolic: null };
  }

  const systolic = parts[0].trim();
  const diastolic = parts[1].trim();

  // Check for empty or non-numeric values
  // Both must be present and valid
  const systolicNum = systolic && !isNaN(Number(systolic)) ? Number(systolic) : null;
  const diastolicNum = diastolic && !isNaN(Number(diastolic)) ? Number(diastolic) : null;

  // If either is invalid, return both as null (data quality issue)
  if (systolicNum === null || diastolicNum === null) {
    return { systolic: null, diastolic: null };
  }

  return { systolic: systolicNum, diastolic: diastolicNum };
}

/**
 * Calculate blood pressure risk score
 * Note: If systolic and diastolic fall into different categories, use the higher risk
 */
export function calculateBloodPressureScore(bp: string | null): number {
  const { systolic, diastolic } = parseBloodPressure(bp);

  // Invalid/Missing Data
  if (systolic === null || diastolic === null) {
    return 0;
  }

  // Determine category based on BOTH systolic and diastolic
  // Stage 2: Systolic ≥140 OR Diastolic ≥90
  if (systolic >= 140 || diastolic >= 90) {
    return 4;
  }

  // Stage 1: Systolic 130-139 OR Diastolic 80-89
  if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return 3;
  }

  // Elevated: Systolic 120-129 AND Diastolic <80
  if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return 2;
  }

  // Normal: Systolic <120 AND Diastolic <80
  if (systolic < 120 && diastolic < 80) {
    return 1;
  }

  // Fallback (should not reach here with valid data)
  return 0;
}

/**
 * Parse and validate temperature value
 */
export function parseTemperature(temp: number | string | null): number | null {
  if (temp === null || temp === undefined || temp === '') {
    return null;
  }

  // If it's already a number
  if (typeof temp === 'number') {
    return isNaN(temp) ? null : temp;
  }

  // If it's a string, try to parse it
  if (typeof temp === 'string') {
    const trimmed = temp.trim();
    const parsed = Number(trimmed);
    return isNaN(parsed) ? null : parsed;
  }

  return null;
}

/**
 * Calculate temperature risk score
 */
export function calculateTemperatureScore(temp: number | string | null): number {
  const temperature = parseTemperature(temp);

  // Invalid/Missing Data
  if (temperature === null) {
    return 0;
  }

  // Normal
  if (temperature <= 99.5) {
    return 0;
  }

  // Low Fever
  if (temperature >= 99.6 && temperature <= 100.9) {
    return 1;
  }

  // High Fever (≥101.0)
  if (temperature >= 101.0) {
    return 2;
  }

  return 0;
}

/**
 * Parse and validate age value
 */
export function parseAge(age: number | string | null): number | null {
  if (age === null || age === undefined || age === '') {
    return null;
  }

  // If it's already a number
  if (typeof age === 'number') {
    return isNaN(age) ? null : age;
  }

  // If it's a string, try to parse it
  if (typeof age === 'string') {
    const trimmed = age.trim();
    const parsed = Number(trimmed);
    return isNaN(parsed) ? null : parsed;
  }

  return null;
}

/**
 * Calculate age risk score
 */
export function calculateAgeScore(age: number | string | null): number {
  const ageNum = parseAge(age);

  // Invalid/Missing Data
  if (ageNum === null) {
    return 0;
  }

  // Under 40
  if (ageNum < 40) {
    return 1;
  }

  // 40-65 (inclusive)
  if (ageNum >= 40 && ageNum <= 65) {
    return 1;
  }

  // Over 65
  if (ageNum > 65) {
    return 2;
  }

  return 0;
}

/**
 * Check if patient has fever (temperature ≥ 99.6°F)
 */
export function hasFever(temp: number | string | null): boolean {
  const temperature = parseTemperature(temp);
  return temperature !== null && temperature >= 99.6;
}

/**
 * Check if patient has data quality issues
 */
export function hasDataQualityIssues(patient: Patient): boolean {
  const issues: string[] = [];

  // Check blood pressure
  const { systolic, diastolic } = parseBloodPressure(patient.blood_pressure);
  if (systolic === null || diastolic === null) {
    issues.push('Invalid/missing blood pressure');
  }

  // Check temperature
  const temp = parseTemperature(patient.temperature);
  if (temp === null) {
    issues.push('Invalid/missing temperature');
  }

  // Check age
  const age = parseAge(patient.age);
  if (age === null) {
    issues.push('Invalid/missing age');
  }

  return issues.length > 0;
}

/**
 * Get list of data quality issues for a patient
 */
export function getDataQualityIssues(patient: Patient): string[] {
  const issues: string[] = [];

  // Check blood pressure
  const { systolic, diastolic } = parseBloodPressure(patient.blood_pressure);
  if (systolic === null || diastolic === null) {
    issues.push('Invalid/missing blood pressure');
  }

  // Check temperature
  const temp = parseTemperature(patient.temperature);
  if (temp === null) {
    issues.push('Invalid/missing temperature');
  }

  // Check age
  const age = parseAge(patient.age);
  if (age === null) {
    issues.push('Invalid/missing age');
  }

  return issues;
}

/**
 * Calculate complete risk assessment for a patient
 */
export function assessPatientRisk(patient: Patient): PatientRiskAssessment {
  const bpScore = calculateBloodPressureScore(patient.blood_pressure);
  const tempScore = calculateTemperatureScore(patient.temperature);
  const ageScore = calculateAgeScore(patient.age);
  const totalScore = bpScore + tempScore + ageScore;

  const scores: RiskScores = {
    bloodPressure: bpScore,
    temperature: tempScore,
    age: ageScore,
    total: totalScore,
  };

  return {
    patient_id: patient.patient_id,
    patient,
    scores,
    isHighRisk: totalScore >= 4,
    hasFever: hasFever(patient.temperature),
    hasDataQualityIssues: hasDataQualityIssues(patient),
    issues: getDataQualityIssues(patient),
  };
}

/**
 * Assess all patients and return categorized lists
 */
export function assessAllPatients(patients: Patient[]): {
  assessments: PatientRiskAssessment[];
  highRiskPatients: string[];
  feverPatients: string[];
  dataQualityIssues: string[];
} {
  const assessments = patients.map(assessPatientRisk);

  const highRiskPatients = assessments
    .filter(a => a.isHighRisk)
    .map(a => a.patient_id);

  const feverPatients = assessments
    .filter(a => a.hasFever)
    .map(a => a.patient_id);

  const dataQualityIssues = assessments
    .filter(a => a.hasDataQualityIssues)
    .map(a => a.patient_id);

  return {
    assessments,
    highRiskPatients,
    feverPatients,
    dataQualityIssues,
  };
}
