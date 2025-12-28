import { describe, it, expect } from 'vitest';
import {
  parseBloodPressure,
  calculateBloodPressureScore,
  parseTemperature,
  calculateTemperatureScore,
  parseAge,
  calculateAgeScore,
  hasFever,
  hasDataQualityIssues,
  assessPatientRisk,
} from '../utils/riskScoring';
import type { Patient } from '../types/patient';

describe('Blood Pressure Parsing', () => {
  it('should parse valid blood pressure', () => {
    expect(parseBloodPressure('120/80')).toEqual({ systolic: 120, diastolic: 80 });
    expect(parseBloodPressure('140/90')).toEqual({ systolic: 140, diastolic: 90 });
  });

  it('should handle invalid blood pressure', () => {
    expect(parseBloodPressure('150/')).toEqual({ systolic: null, diastolic: null });
    expect(parseBloodPressure('/90')).toEqual({ systolic: null, diastolic: null });
    expect(parseBloodPressure(null)).toEqual({ systolic: null, diastolic: null });
    expect(parseBloodPressure('INVALID')).toEqual({ systolic: null, diastolic: null });
    expect(parseBloodPressure('')).toEqual({ systolic: null, diastolic: null });
  });
});

describe('Blood Pressure Score Calculation', () => {
  it('should return 0 for invalid/missing data', () => {
    expect(calculateBloodPressureScore(null)).toBe(0);
    expect(calculateBloodPressureScore('150/')).toBe(0);
    expect(calculateBloodPressureScore('/90')).toBe(0);
    expect(calculateBloodPressureScore('INVALID')).toBe(0);
  });

  it('should return 1 for normal (Systolic <120 AND Diastolic <80)', () => {
    expect(calculateBloodPressureScore('110/70')).toBe(1);
    expect(calculateBloodPressureScore('119/79')).toBe(1);
    expect(calculateBloodPressureScore('100/60')).toBe(1);
  });

  it('should return 2 for elevated (Systolic 120-129 AND Diastolic <80)', () => {
    expect(calculateBloodPressureScore('120/70')).toBe(2);
    expect(calculateBloodPressureScore('125/75')).toBe(2);
    expect(calculateBloodPressureScore('129/79')).toBe(2);
  });

  it('should return 3 for Stage 1 (Systolic 130-139 OR Diastolic 80-89)', () => {
    expect(calculateBloodPressureScore('130/70')).toBe(3);
    expect(calculateBloodPressureScore('135/75')).toBe(3);
    expect(calculateBloodPressureScore('139/79')).toBe(3);
    expect(calculateBloodPressureScore('110/80')).toBe(3);
    expect(calculateBloodPressureScore('110/85')).toBe(3);
    expect(calculateBloodPressureScore('110/89')).toBe(3);
    expect(calculateBloodPressureScore('135/85')).toBe(3); // Both in Stage 1
  });

  it('should return 4 for Stage 2 (Systolic ≥140 OR Diastolic ≥90)', () => {
    expect(calculateBloodPressureScore('140/70')).toBe(4);
    expect(calculateBloodPressureScore('150/80')).toBe(4);
    expect(calculateBloodPressureScore('110/90')).toBe(4);
    expect(calculateBloodPressureScore('110/95')).toBe(4);
    expect(calculateBloodPressureScore('150/95')).toBe(4); // Both in Stage 2
  });

  it('should use higher risk when categories differ', () => {
    // Systolic Stage 2, Diastolic Normal → Stage 2 (4)
    expect(calculateBloodPressureScore('150/70')).toBe(4);
    
    // Systolic Elevated, Diastolic Stage 1 → Stage 1 (3)
    expect(calculateBloodPressureScore('125/85')).toBe(3);
  });
});

describe('Temperature Parsing', () => {
  it('should parse valid temperatures', () => {
    expect(parseTemperature(98.6)).toBe(98.6);
    expect(parseTemperature(99.5)).toBe(99.5);
    expect(parseTemperature('100.2')).toBe(100.2);
  });

  it('should handle invalid temperatures', () => {
    expect(parseTemperature(null)).toBe(null);
    expect(parseTemperature('TEMP_ERROR')).toBe(null);
    expect(parseTemperature('invalid')).toBe(null);
    expect(parseTemperature('')).toBe(null);
  });
});

describe('Temperature Score Calculation', () => {
  it('should return 0 for invalid/missing data', () => {
    expect(calculateTemperatureScore(null)).toBe(0);
    expect(calculateTemperatureScore('TEMP_ERROR')).toBe(0);
    expect(calculateTemperatureScore('invalid')).toBe(0);
  });

  it('should return 0 for normal temperature (≤99.5°F)', () => {
    expect(calculateTemperatureScore(98.6)).toBe(0);
    expect(calculateTemperatureScore(99.0)).toBe(0);
    expect(calculateTemperatureScore(99.5)).toBe(0);
  });

  it('should return 1 for low fever (99.6-100.9°F)', () => {
    expect(calculateTemperatureScore(99.6)).toBe(1);
    expect(calculateTemperatureScore(100.0)).toBe(1);
    expect(calculateTemperatureScore(100.9)).toBe(1);
  });

  it('should return 2 for high fever (≥101.0°F)', () => {
    expect(calculateTemperatureScore(101.0)).toBe(2);
    expect(calculateTemperatureScore(102.5)).toBe(2);
    expect(calculateTemperatureScore(105.0)).toBe(2);
  });
});

describe('Age Parsing', () => {
  it('should parse valid ages', () => {
    expect(parseAge(25)).toBe(25);
    expect(parseAge(45)).toBe(45);
    expect(parseAge('67')).toBe(67);
  });

  it('should handle invalid ages', () => {
    expect(parseAge(null)).toBe(null);
    expect(parseAge('fifty-three')).toBe(null);
    expect(parseAge('unknown')).toBe(null);
    expect(parseAge('')).toBe(null);
  });
});

describe('Age Score Calculation', () => {
  it('should return 0 for invalid/missing data', () => {
    expect(calculateAgeScore(null)).toBe(0);
    expect(calculateAgeScore('fifty-three')).toBe(0);
    expect(calculateAgeScore('unknown')).toBe(0);
  });

  it('should return 1 for under 40', () => {
    expect(calculateAgeScore(20)).toBe(1);
    expect(calculateAgeScore(30)).toBe(1);
    expect(calculateAgeScore(39)).toBe(1);
  });

  it('should return 1 for 40-65 (inclusive)', () => {
    expect(calculateAgeScore(40)).toBe(1);
    expect(calculateAgeScore(50)).toBe(1);
    expect(calculateAgeScore(65)).toBe(1);
  });

  it('should return 2 for over 65', () => {
    expect(calculateAgeScore(66)).toBe(2);
    expect(calculateAgeScore(70)).toBe(2);
    expect(calculateAgeScore(85)).toBe(2);
  });
});

describe('Fever Detection', () => {
  it('should detect fever (≥99.6°F)', () => {
    expect(hasFever(99.6)).toBe(true);
    expect(hasFever(100.0)).toBe(true);
    expect(hasFever(101.5)).toBe(true);
  });

  it('should not detect fever (<99.6°F)', () => {
    expect(hasFever(98.6)).toBe(false);
    expect(hasFever(99.5)).toBe(false);
  });

  it('should handle invalid temperatures', () => {
    expect(hasFever(null)).toBe(false);
    expect(hasFever('TEMP_ERROR')).toBe(false);
  });
});

describe('Data Quality Issues', () => {
  it('should detect patients with missing blood pressure', () => {
    const patient: Patient = {
      patient_id: 'TEST001',
      name: 'Test Patient',
      age: 45,
      gender: 'M',
      blood_pressure: null,
      temperature: 98.6,
      visit_date: '2024-01-15',
      diagnosis: 'Test',
      medications: 'None',
    };
    expect(hasDataQualityIssues(patient)).toBe(true);
  });

  it('should detect patients with invalid blood pressure', () => {
    const patient: Patient = {
      patient_id: 'TEST002',
      name: 'Test Patient',
      age: 45,
      gender: 'M',
      blood_pressure: '150/',
      temperature: 98.6,
      visit_date: '2024-01-15',
      diagnosis: 'Test',
      medications: 'None',
    };
    expect(hasDataQualityIssues(patient)).toBe(true);
  });

  it('should detect patients with missing temperature', () => {
    const patient: Patient = {
      patient_id: 'TEST003',
      name: 'Test Patient',
      age: 45,
      gender: 'M',
      blood_pressure: '120/80',
      temperature: null,
      visit_date: '2024-01-15',
      diagnosis: 'Test',
      medications: 'None',
    };
    expect(hasDataQualityIssues(patient)).toBe(true);
  });

  it('should detect patients with missing age', () => {
    const patient: Patient = {
      patient_id: 'TEST004',
      name: 'Test Patient',
      age: null,
      gender: 'M',
      blood_pressure: '120/80',
      temperature: 98.6,
      visit_date: '2024-01-15',
      diagnosis: 'Test',
      medications: 'None',
    };
    expect(hasDataQualityIssues(patient)).toBe(true);
  });

  it('should not flag patients with valid data', () => {
    const patient: Patient = {
      patient_id: 'TEST005',
      name: 'Test Patient',
      age: 45,
      gender: 'M',
      blood_pressure: '120/80',
      temperature: 98.6,
      visit_date: '2024-01-15',
      diagnosis: 'Test',
      medications: 'None',
    };
    expect(hasDataQualityIssues(patient)).toBe(false);
  });
});

describe('Complete Patient Risk Assessment', () => {
  it('should correctly assess high-risk patient', () => {
    const patient: Patient = {
      patient_id: 'HIGH_RISK_001',
      name: 'High Risk Patient',
      age: 70, // 2 points (over 65)
      gender: 'M',
      blood_pressure: '150/95', // 4 points (Stage 2)
      temperature: 98.6, // 0 points (normal)
      visit_date: '2024-01-15',
      diagnosis: 'Hypertension',
      medications: 'Med A',
    };

    const assessment = assessPatientRisk(patient);
    
    expect(assessment.scores.age).toBe(2);
    expect(assessment.scores.bloodPressure).toBe(4);
    expect(assessment.scores.temperature).toBe(0);
    expect(assessment.scores.total).toBe(6);
    expect(assessment.isHighRisk).toBe(true);
    expect(assessment.hasFever).toBe(false);
    expect(assessment.hasDataQualityIssues).toBe(false);
  });

  it('should correctly assess patient with fever', () => {
    const patient: Patient = {
      patient_id: 'FEVER_001',
      name: 'Fever Patient',
      age: 35, // 1 point
      gender: 'F',
      blood_pressure: '120/70', // 2 points (Elevated)
      temperature: 101.5, // 2 points (High Fever)
      visit_date: '2024-01-15',
      diagnosis: 'Flu',
      medications: 'Med B',
    };

    const assessment = assessPatientRisk(patient);
    
    expect(assessment.scores.temperature).toBe(2);
    expect(assessment.scores.total).toBe(5);
    expect(assessment.hasFever).toBe(true);
    expect(assessment.isHighRisk).toBe(true);
  });

  it('should correctly assess patient with data quality issues', () => {
    const patient: Patient = {
      patient_id: 'DATA_ISSUE_001',
      name: 'Data Issue Patient',
      age: 'unknown', // Invalid
      gender: 'M',
      blood_pressure: '150/', // Invalid
      temperature: 'TEMP_ERROR', // Invalid
      visit_date: '2024-01-15',
      diagnosis: 'Unknown',
      medications: 'None',
    };

    const assessment = assessPatientRisk(patient);
    
    expect(assessment.scores.age).toBe(0);
    expect(assessment.scores.bloodPressure).toBe(0);
    expect(assessment.scores.temperature).toBe(0);
    expect(assessment.scores.total).toBe(0);
    expect(assessment.hasDataQualityIssues).toBe(true);
    expect(assessment.issues.length).toBe(3);
  });

  it('should correctly assess normal patient', () => {
    const patient: Patient = {
      patient_id: 'NORMAL_001',
      name: 'Normal Patient',
      age: 30, // 1 point
      gender: 'M',
      blood_pressure: '110/70', // 1 point (Normal)
      temperature: 98.6, // 0 points
      visit_date: '2024-01-15',
      diagnosis: 'Checkup',
      medications: 'None',
    };

    const assessment = assessPatientRisk(patient);
    
    expect(assessment.scores.total).toBe(2);
    expect(assessment.isHighRisk).toBe(false);
    expect(assessment.hasFever).toBe(false);
    expect(assessment.hasDataQualityIssues).toBe(false);
  });
});
