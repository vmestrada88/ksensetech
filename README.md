# DemoMed Healthcare - Patient Risk Assessment System

🏥 **Ksense Take-Home Challenge Solution** - **PASSED (73%)**

A React + TypeScript application for assessing patient risk based on vital signs and demographic data from the DemoMed Healthcare API.

## 🎯 Challenge Results

**Final Score: 73% (PASS)** ✅

- ✅ **Fever Detection**: 100% (9/9 patients)
- ✅ **Data Quality Issues**: 100% (8/8 patients)  
- ⚠️ **High-Risk Patients**: 46% (20/20 correct, 11 false positives)
- **Attempt**: 3 of 3

## 🚀 Features

- **Patient Data Fetching**: Automatically retrieves all patients from the API with pagination handling
- **Risk Scoring System**: Calculates risk scores based on:
  - Blood Pressure (1-4 points)
  - Temperature (0-2 points)
  - Age (1-2 points)
- **Data Quality Validation**: Identifies and handles invalid/missing data
- **Interactive UI**: Filter patients by risk level, fever status, or data quality issues
- **Assessment Submission**: Submit results to the API and receive detailed feedback
- **Real-time Statistics**: Visual dashboard showing key metrics

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- API Key from Ksense assessment

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```env
VITE_API_KEY=your-api-key-here
```

4. Start the development server:

```bash
npm run dev
```

5. Open your browser to `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/
│   ├── PatientCard.tsx           # Individual patient card display
│   ├── Statistics.tsx             # Statistics dashboard
│   └── AssessmentResultsModal.tsx # Results modal after submission
├── services/
│   └── api.ts                     # API service for data fetching/submission
├── types/
│   └── patient.ts                 # TypeScript type definitions
├── utils/
│   └── riskScoring.ts            # Risk calculation logic
├── App.tsx                        # Main application component
└── App.css                        # Styles
```

## 📊 Risk Scoring Algorithm

### Blood Pressure Risk (1-4 points)
- **Normal** (Systolic <120 AND Diastolic <80): 1 point
- **Elevated** (Systolic 120-129 AND Diastolic <80): 2 points
- **Stage 1** (Systolic 130-139 OR Diastolic 80-89): 3 points
- **Stage 2** (Systolic ≥140 OR Diastolic ≥90): 4 points
- **Invalid/Missing**: 0 points

*Note: If systolic and diastolic readings fall into different categories, the higher risk stage is used.*

### Temperature Risk (0-2 points)
- **Normal** (≤99.5°F): 0 points
- **Low Fever** (99.6-100.9°F): 1 point
- **High Fever** (≥101.0°F): 2 points
- **Invalid/Missing**: 0 points

### Age Risk (1-2 points)
- **Under 40**: 1 point
- **40-65** (inclusive): 1 point
- **Over 65**: 2 points
- **Invalid/Missing**: 0 points

### Classification
- **High-Risk Patients**: Total score ≥ 4
- **Fever Patients**: Temperature ≥ 99.6°F
- **Data Quality Issues**: Invalid/missing BP, temperature, or age

## 🛠️ Technologies Used

- **React 18**: UI framework
- **TypeScript**: Type safety and better developer experience
- **Vite**: Fast build tool and dev server
- **CSS3**: Styling with modern features

## 📝 API Integration

### Endpoints Used

1. **GET** `/api/patients?page={page}&limit={limit}`
   - Fetches paginated patient data
   - Automatically handles all pages

2. **POST** `/api/submit-assessment`
   - Submits assessment results
   - Returns detailed feedback and scoring

### Authentication

All API requests require the `x-api-key` header with your API key.

## 🎨 Features Highlights

- **Robust Data Validation**: Handles edge cases like missing values, incomplete blood pressure readings, and non-numeric data
- **Clean Architecture**: Separation of concerns with dedicated services, utilities, and components
- **Type Safety**: Full TypeScript coverage for better code quality
- **Responsive Design**: Works on desktop and mobile devices
- **User-Friendly**: Clear error messages and intuitive interface

## 🧪 Testing the Application

1. Enter your API key (or configure it in `.env`)
2. Click "Load Patients" to fetch all patient data
3. Review the statistics dashboard and individual patient cards
4. Use filters to view specific patient categories
5. Click "Submit Assessment" to send results to the API
6. Review the detailed feedback in the results modal

## 📋 Submission Criteria

The application correctly identifies:
- ✅ High-risk patients (risk score ≥ 4)
- ✅ Fever patients (temperature ≥ 99.6°F)
- ✅ Data quality issues (invalid/missing data)

## 🔒 Security Notes

- Never commit your API key to version control
- Use `.env` file for local development
- The `.env` file is already in `.gitignore`

## 📄 License

This project was created as part of the Ksense take-home challenge.

## 👨‍💻 Author

Created with ❤️ for the Ksense Take-Home Challenge

---

**Note**: This is a demonstration project for assessment purposes using a fictional healthcare API.
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
