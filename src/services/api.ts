const API_BASE_URL = 'https://assessment.ksensetech.com/api';
const API_KEY = import.meta.env.VITE_API_KEY || '';

/**
 * API Service for DemoMed Healthcare API
 */
export class ApiService {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string = API_BASE_URL, apiKey: string = API_KEY) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  /**
   * Get common headers for API requests
   */
  private getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey,
    };
  }

  /**
   * Fetch patients with pagination
   */
  async fetchPatients(page: number = 1, limit: number = 10) {
    try {
      const url = `${this.baseUrl}/patients?page=${page}&limit=${limit}`;
      console.log('Fetching patients from:', url);
      console.log('Using API key:', this.apiKey ? '***' + this.apiKey.slice(-4) : 'MISSING');
      
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching patients:', error);
      throw error;
    }
  }

  /**
   * Parse retry_after from error response
   */
  private parseRetryAfter(errorMsg: string): number | null {
    try {
      // Extract JSON from error message like: {"error":"Rate limit exceeded","retry_after":24}
      const jsonMatch = errorMsg.match(/\{.*\}/);
      if (jsonMatch) {
        const errorData = JSON.parse(jsonMatch[0]);
        return errorData.retry_after || null;
      }
    } catch {
      // Ignore parsing errors
    }
    return null;
  }

  /**
   * Fetch all patients (handles pagination automatically)
   * Optimized for speed while avoiding rate limits
   */
  async fetchAllPatients() {
    const allPatients = [];
    const limit = 20; // Use maximum to minimize number of requests (3 pages vs 10)
    let page = 1;
    let hasMorePages = true;
    const maxPages = 5; // Safety limit (should only need 3)

    console.log('🔄 Loading all patients (optimized: 20 per page)...');

    while (hasMorePages && page <= maxPages) {
      let success = false;
      let attempts = 0;
      const maxAttempts = 4; // Handle 8% intermittent failures

      while (!success && attempts < maxAttempts) {
        attempts++;
        
        try {
          console.log(`📄 Page ${page} (attempt ${attempts})...`);
          
          const response = await this.fetchPatients(page, limit);
          
          if (response.data && response.data.length > 0) {
            const newPatients = response.data.length;
            allPatients.push(...response.data);
            console.log(`✅ Page ${page}: +${newPatients} patients (Total: ${allPatients.length})`);
            success = true;
            
            // Check if there are more pages
            const hasNext = response.pagination?.hasNext ?? false;
            
            if (!hasNext) {
              console.log(`📋 All pages loaded!`);
              hasMorePages = false;
            } else {
              // Moderate delay between successful pages (balance speed vs rate limiting)
              await new Promise(resolve => setTimeout(resolve, 7000)); // 7 seconds
              page++;
            }
          } else {
            console.log(`📋 No more data`);
            hasMorePages = false;
          }
        } catch (error: any) {
          const errorMsg = error.message || '';
          const retryAfter = this.parseRetryAfter(errorMsg);
          const isRateLimit = errorMsg.includes('429');
          const isServerError = errorMsg.includes('500') || errorMsg.includes('503') || errorMsg.includes('502');
          
          console.error(`❌ Page ${page} error (attempt ${attempts})`);
          
          if (attempts < maxAttempts) {
            let delay = 10000; // Default 10s
            
            if (isRateLimit && retryAfter) {
              delay = (retryAfter + 2) * 1000; // Use API's guidance
            } else if (isServerError) {
              delay = 5000; // Quick retry for intermittent server errors
            }
            
            console.log(`⏱️  Retry in ${delay/1000}s...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          } else {
            // If we have patients, return what we have
            if (allPatients.length > 0) {
              console.warn(`⚠️  Stopping after ${attempts} failed attempts. Returning ${allPatients.length} patients.`);
              hasMorePages = false;
            } else {
              throw new Error('Failed to load patients. Please refresh and try again in 30 seconds.');
            }
          }
        }
      }

      if (!success && allPatients.length > 0) {
        hasMorePages = false;
      }
    }

    if (allPatients.length === 0) {
      throw new Error('No patients loaded. Please wait 30 seconds and try again.');
    }

    console.log(`\n✅ Loaded ${allPatients.length} patients`);
    return allPatients;
  }

  /**
   * Submit assessment results
   */
  async submitAssessment(submission: {
    high_risk_patients: string[];
    fever_patients: string[];
    data_quality_issues: string[];
  }) {
    try {
      const url = `${this.baseUrl}/submit-assessment`;
      console.log('Submitting assessment to:', url);
      console.log('Submission data:', submission);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(submission),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error submitting assessment:', error);
      throw error;
    }
  }
}


export const apiService = new ApiService();
