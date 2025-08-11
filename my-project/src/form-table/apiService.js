// apiService.js
import axios from 'axios';

// Environment configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


const api = axios.create({
  baseURL: API_BASE_URL,

  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens
api.interceptors.request.use(
  (config) => {
    try {
      // Try both token keys
      const token = localStorage.getItem('adminToken') || localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Token ${token}`;
      }
      
      // Add request timestamp for debugging
      config.metadata = { startTime: new Date() };
      
      return config;
    } catch (error) {
      console.error('Request interceptor error:', error);
      return config;
    }
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors and logging
api.interceptors.response.use(
  (response) => {
    // Log response time in development
    if (process.env.NODE_ENV === 'development' && response.config.metadata) {
      const endTime = new Date();
      const duration = endTime - response.config.metadata.startTime;
      console.log(`API Response: ${response.config.method.toUpperCase()} ${response.config.url} - ${duration}ms`);
    }
    
    return response;
  },
  (error) => {
    // Handle common error scenarios
    if (error.response?.status === 401) {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUser');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    } else if (error.response?.status === 403) {
      // Handle forbidden access
      console.error('Access forbidden:', error.response.data);
    } else if (error.response?.status >= 500) {
      // Handle server errors
      console.error('Server error:', error.response.data);
    }
    
    return Promise.reject(error);
  }
);

// API Service Class
class ApiService {
  constructor() {
    this.retryCount = 3;
    this.retryDelay = 1000;
  }

  // ==================== UTILITY METHODS ====================
  
  /**
   * Handle API errors consistently
   * @param {Error} error - Axios error object
   */
  handleError(error) {
    const errorResponse = {
      status: 0,
      message: 'An unexpected error occurred',
      errors: {},
      isServerError: false,
      isNetworkError: false,
      isUnknownError: false
    };

    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      errorResponse.status = status;
      errorResponse.isServerError = true;
      
      // Handle different error formats
      if (typeof data === 'string') {
        errorResponse.message = data;
      } else if (data.detail) {
        errorResponse.message = data.detail;
      } else if (data.message) {
        errorResponse.message = data.message;
      } else if (data.error) {
        errorResponse.message = data.error;
      } else if (data.errors) {
        errorResponse.errors = data.errors;
        errorResponse.message = 'Validation errors occurred';
      } else if (status === 400) {
        errorResponse.message = 'Bad request';
      } else if (status === 404) {
        errorResponse.message = 'Resource not found';
      } else if (status === 500) {
        errorResponse.message = 'Internal server error';
      }
      
      // Include all error data for debugging
      errorResponse.data = data;
      
    } else if (error.request) {
      // Request was made but no response received
      errorResponse.isNetworkError = true;
      errorResponse.message = 'Network error. Please check your connection.';
    } else {
      // Something else happened
      errorResponse.isUnknownError = true;
      errorResponse.message = error.message || 'An unexpected error occurred';
    }

    // Log error in development
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', errorResponse);
    }

    return errorResponse;
  }

  /**
   * Retry failed requests with exponential backoff
   * @param {Function} apiCall - The API call function
   * @param {number} retries - Number of retries remaining
   */
  async retryRequest(apiCall, retries = this.retryCount) {
    try {
      return await apiCall();
    } catch (error) {
      if (retries > 0 && (error.response?.status >= 500 || error.code === 'ECONNABORTED')) {
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.retryRequest(apiCall, retries - 1);
      }
      throw error;
    }
  }

  /**
   * Safe API call wrapper with error handling
   * @param {Function} apiCall - The API call function
   * @param {boolean} withRetry - Whether to retry on failure
   */
  async safeApiCall(apiCall, withRetry = false) {
    try {
      if (withRetry) {
        return await this.retryRequest(apiCall);
      }
      return await apiCall();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // ==================== FORM MANAGEMENT ====================
  
  /**
   * Get all forms with optional filtering and pagination
   * @param {Object} params - Query parameters
   */
  async getForms(params = {}) {
    return this.safeApiCall(async () => {
      const response = await api.get('/forms/', { params });
      return response.data;
    });
  }

  /**
   * Get a specific form by ID
   * @param {number} formId - Form ID
   */
  async getForm(formId) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.get(`/forms/${formId}/`);
      return response.data;
    });
  }

  /**
   * Create a new form
   * @param {Object} formData - Form data
   */
  async createForm(formData) {
    if (!formData || !formData.title) {
      throw this.handleError(new Error('Form title is required'));
    }

    return this.safeApiCall(async () => {
      const payload = {
        title: formData.title,
        description: formData.description || '',
        is_active: formData.is_active !== undefined ? formData.is_active : true,
        participant: formData.participant || null,
        fields: (formData.fields || []).map(field => ({
          field_type: field.field_type || field.type,
          label: field.label || '',
          name: field.name || field.label?.toLowerCase().replace(/\s+/g, '_'),
          placeholder: field.placeholder || '',
          is_required: field.is_required !== undefined ? field.is_required : field.required || false,
          options: field.options || []
        }))
      };
      
      const response = await api.post('/forms/', payload);
      return response.data;
    });
  }

  /**
   * Update an existing form
   * @param {number} formId - Form ID
   * @param {Object} formData - Updated form data
   */
  async updateForm(formId, formData) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.put(`/forms/${formId}/`, formData);
      return response.data;
    });
  }

  /**
   * Delete a form
   * @param {number} formId - Form ID
   */
  async deleteForm(formId) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      await api.delete(`/forms/${formId}/`);
      return { success: true };
    });
  }

  /**
   * Duplicate a form
   * @param {number} formId - Form ID to duplicate
   */
  async duplicateForm(formId) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.post(`/forms/${formId}/duplicate/`);
      return response.data;
    });
  }

  // ==================== FORM FIELDS MANAGEMENT ====================
  
  /**
   * Add a new field to an existing form
   * @param {number} formId - Form ID
   * @param {Object} fieldData - Field data
   */
  async addFormField(formId, fieldData) {
    if (!formId || !fieldData) {
      throw this.handleError(new Error('Form ID and field data are required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.post(`/forms/${formId}/fields/`, fieldData);
      return response.data;
    });
  }

  /**
   * Update a form field
   * @param {number} formId - Form ID
   * @param {number} fieldId - Field ID
   * @param {Object} fieldData - Updated field data
   */
  async updateFormField(formId, fieldId, fieldData) {
    if (!formId || !fieldId || !fieldData) {
      throw this.handleError(new Error('Form ID, field ID, and field data are required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.put(`/forms/${formId}/fields/${fieldId}/`, fieldData);
      return response.data;
    });
  }

  /**
   * Delete a form field
   * @param {number} formId - Form ID
   * @param {number} fieldId - Field ID
   */
  async deleteFormField(formId, fieldId) {
    if (!formId || !fieldId) {
      throw this.handleError(new Error('Form ID and field ID are required'));
    }
    
    return this.safeApiCall(async () => {
      await api.delete(`/forms/${formId}/fields/${fieldId}/`);
      return { success: true };
    });
  }

  /**
   * Get all available field types
   */
  async getFieldTypes() {
    return this.safeApiCall(async () => {
      const response = await api.get('/field-types/');
      return response.data;
    });
  }

  // ==================== FORM SUBMISSIONS ====================
  
  /**
   * Get all submissions for a specific form
   * @param {number} formId - Form ID
   * @param {Object} params - Query parameters
   */
  async getFormSubmissions(formId, params = {}) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.get(`/forms/${formId}/submissions/`, { params });
      return response.data;
    });
  }

  /**
   * Get a specific submission
   * @param {number} formId - Form ID
   * @param {number} submissionId - Submission ID
   */
  async getFormSubmission(formId, submissionId) {
    if (!formId || !submissionId) {
      throw this.handleError(new Error('Form ID and submission ID are required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.get(`/forms/${formId}/submissions/${submissionId}/`);
      return response.data;
    });
  }

  /**
   * Create a new form submission
   * @param {number} formId - Form ID
   * @param {Object} submissionData - Submission data
   */
  async createFormSubmission(formId, submissionData) {
    if (!formId || !submissionData) {
      throw this.handleError(new Error('Form ID and submission data are required'));
    }

    return this.safeApiCall(async () => {
      const { participant, ...formFields } = submissionData;

      const payload = {
        submitted_data: formFields,
        participant: participant || null
      };

      if (process.env.NODE_ENV === 'development') {
        console.log('Submission payload:', payload);
      }

      const response = await api.post(`/forms/${formId}/submissions/`, payload);
      return response.data;
    });
  }

  /**
   * Update a form submission
   * @param {number} formId - Form ID
   * @param {number} submissionId - Submission ID
   * @param {Object} submissionData - Updated submission data
   */
  async updateFormSubmission(formId, submissionId, submissionData) {
    if (!formId || !submissionId || !submissionData) {
      throw this.handleError(new Error('Form ID, submission ID, and submission data are required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.put(`/forms/${formId}/submissions/${submissionId}/`, submissionData);
      return response.data;
    });
  }

  /**
   * Delete a form submission
   * @param {number} formId - Form ID
   * @param {number} submissionId - Submission ID
   */
  async deleteFormSubmission(formId, submissionId) {
    if (!formId || !submissionId) {
      throw this.handleError(new Error('Form ID and submission ID are required'));
    }
    
    return this.safeApiCall(async () => {
      await api.delete(`/forms/${formId}/submissions/${submissionId}/`);
      return { success: true };
    });
  }

  /**
   * Bulk delete form submissions
   * @param {number} formId - Form ID
   * @param {Array} submissionIds - Array of submission IDs
   */
  async bulkDeleteSubmissions(formId, submissionIds) {
    if (!formId || !Array.isArray(submissionIds) || submissionIds.length === 0) {
      throw this.handleError(new Error('Form ID and submission IDs array are required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.post(`/forms/${formId}/submissions/bulk-delete/`, {
        submission_ids: submissionIds
      });
      return response.data;
    });
  }

  // ==================== PARTICIPANTS ====================
  
  /**
   * Get all participants
   */
  async getParticipants() {
    return this.safeApiCall(async () => {
      const response = await api.get('/participants/');
      return response.data;
    });
  }

  /**
   * Fetch all participants (alias for getParticipants)
   */
  async fetchParticipants() {
    return this.getParticipants();
  }

  // ==================== TABLE COLUMNS MANAGEMENT ====================
  
  /**
   * Get table columns for a form
   * @param {number} formId - Form ID
   */
  async getFormTableColumns(formId) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.get(`/forms/${formId}/table-columns/`);
      return response.data;
    });
  }

  /**
   * Update table columns for a form
   * @param {number} formId - Form ID
   * @param {Array} columns - Array of column data
   */
  async updateFormTableColumns(formId, columns) {
    if (!formId || !Array.isArray(columns)) {
      throw this.handleError(new Error('Form ID and columns array are required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.post(`/forms/${formId}/table-columns/`, { columns });
      return response.data;
    });
  }

  // ==================== STATISTICS AND DASHBOARD ====================
  
  /**
   * Get statistics for a specific form
   * @param {number} formId - Form ID
   */
  async getFormStatistics(formId) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.get(`/forms/${formId}/stats/`);
      return response.data;
    });
  }

  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    return this.safeApiCall(async () => {
      const response = await api.get('/dashboard/stats/');
      return response.data;
    });
  }

  /**
   * Get categorized aggregated form data
   */
  async getAggregatedFormData() {
    return this.safeApiCall(async () => {
      const response = await api.get('/aggregated-data/');
      return response.data;
    });
  }

  // ==================== BENEFICIARY DATA ====================
  
  /**
   * Fetch all beneficiary form submissions
   * @param {Object} params - Query parameters
   */
  async getBeneficiaryData(params = {}) {
    return this.safeApiCall(async () => {
      const response = await api.get('/beneficiary/data/', { params });
      return response.data;
    });
  }

  /**
   * Fetch beneficiary statistics
   * @param {Object} params - Query parameters
   */
  async getBeneficiaryStats(params = {}) {
    return this.safeApiCall(async () => {
      const response = await api.get('/beneficiary/stats/', { params });
      return response.data;
    });
  }

  /**
   * Export beneficiary data
   * @param {Object} params - Export parameters
   */
  async exportBeneficiaryData(params = {}) {
    return this.safeApiCall(async () => {
      const response = await api.get('/beneficiary/export/', {
        params,
        responseType: 'blob'
      });
      return response.data;
    });
  }

  /**
   * Search beneficiary submissions with filters
   * @param {Object} params - Search parameters
   */
  async searchBeneficiaries(params = {}) {
    return this.safeApiCall(async () => {
      const response = await api.get('/beneficiary/search/', { params });
      return response.data;
    });
  }

  // ==================== FILE UPLOAD ====================
  
 /**
 * Upload a file
 * @param {File} file - File to upload
 * @param {Function} onProgress - Progress callback function
 */
async uploadFile(file, onProgress = null) {
  if (!file) {
    throw this.handleError(new Error('File is required'));
  }
  
  return this.safeApiCall(async () => {
    const formData = new FormData();
    formData.append('file', file);
    
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }; 
    
    if (onProgress) {
      config.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      };
    }
    
    const response = await api.post('/upload/', formData, config);
    return response.data;
  });
}

  // ==================== EXPORT FUNCTIONS ====================
  
  /**
   * Export form submissions as CSV
   * @param {number} formId - Form ID
   * @param {Object} params - Export parameters
   */
  async exportSubmissions(formId, params = {}) {
    if (!formId) {
      throw this.handleError(new Error('Form ID is required'));
    }
    
    return this.safeApiCall(async () => {
      const response = await api.get(`/forms/${formId}/export/`, {
        params,
        responseType: 'blob'
      });
      return response.data;
    });
  }

  async exportSubmissions(formId, params = {}) {
  if (!formId) {
    throw this.handleError(new Error('Form ID is required'));
  }

  return this.safeApiCall(async () => {
    const response = await api.get(`/forms/${formId}/export/`, {
      params,
      responseType: 'blob'  // important for CSV download
    });
    return response.data;
  });
}


  // ==================== VALIDATION METHODS ====================
  
  /**
   * Validate form data before submission
   * @param {Object} formData - Form data to validate
   * @param {Array} fields - Form fields configuration
   */
  validateFormData(formData, fields) {
    if (!formData || !Array.isArray(fields)) {
      return {
        isValid: false,
        errors: { general: 'Invalid form data or fields configuration' }
      };
    }

    const errors = {};
    
    fields.forEach(field => {
      if (!field.label) return;
      
      const value = formData[field.label];
      
      // Required field validation
      if (field.is_required && (!value || value === '')) {
        errors[field.label] = `${field.label} is required`;
        return;
      }
      
      // Skip validation if field is empty and not required
      if (!value || value === '') return;
      
      // Type-specific validation
      try {
        this.validateFieldValue(value, field, errors);
      } catch (error) {
        errors[field.label] = error.message;
      }
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validate individual field value
   * @param {any} value - Field value
   * @param {Object} field - Field configuration
   * @param {Object} errors - Errors object to populate
   */
  validateFieldValue(value, field, errors) {
    const fieldName = field.label;
    
    // Length validation
    if (field.min_length && value.length < field.min_length) {
      errors[fieldName] = `${fieldName} must be at least ${field.min_length} characters`;
      return;
    }
    if (field.max_length && value.length > field.max_length) {
      errors[fieldName] = `${fieldName} must not exceed ${field.max_length} characters`;
      return;
    }
    
    // Type-specific validation
    switch (field.field_type) {
      case 'email':
        if (!this.isValidEmail(value)) {
          errors[fieldName] = 'Please enter a valid email address';
        }
        break;
        
      case 'url':
        if (!this.isValidURL(value)) {
          errors[fieldName] = 'Please enter a valid URL';
        }
        break;
        
      case 'number':
        if (isNaN(value)) {
          errors[fieldName] = 'Please enter a valid number';
        }
        break;
        
      case 'password':
        const passwordErrors = this.validatePassword(value);
        if (passwordErrors.length > 0) {
          errors[fieldName] = passwordErrors.join(', ');
        }
        break;
        
      case 'date':
        if (!this.isValidDate(value)) {
          errors[fieldName] = 'Please enter a valid date';
        }
        break;
        
      case 'phone':
        if (!this.isValidPhone(value)) {
          errors[fieldName] = 'Please enter a valid phone number';
        }
        break;
    }
    
    // Custom validation rules
    if (field.validation) {
      const validationErrors = this.validateWithCustomRules(value, field.validation);
      if (validationErrors.length > 0) {
        errors[fieldName] = validationErrors.join(', ');
      }
    }
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate URL format
   * @param {string} url - URL to validate
   */
  isValidURL(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Validate date format
   * @param {string} date - Date to validate
   */
  isValidDate(date) {
    const dateObj = new Date(date);
    return dateObj instanceof Date && !isNaN(dateObj);
  }

  /**
   * Validate phone number format
   * @param {string} phone - Phone number to validate
   */
  isValidPhone(phone) {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  }

  /**
   * Validate password with specific rules
   * @param {string} password - Password to validate
   */
  validatePassword(password) {
    const errors = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return errors;
  }

  /**
   * Get password validation status for UI hints
   * @param {string} password - Password to validate
   */
  getPasswordValidationStatus(password) {
    return {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
  }

  /**
   * Validate with custom validation rules
   * @param {any} value - Value to validate
   * @param {Object} validation - Validation rules
   */
  validateWithCustomRules(value, validation) {
    const errors = [];
    
    if (validation.min_value !== null && parseFloat(value) < validation.min_value) {
      errors.push(`Value must be at least ${validation.min_value}`);
    }
    if (validation.max_value !== null && parseFloat(value) > validation.max_value) {
      errors.push(`Value must not exceed ${validation.max_value}`);
    }
    if (validation.regex_pattern) {
      try {
        if (!new RegExp(validation.regex_pattern).test(value)) {
          errors.push(validation.custom_error_message || 'Invalid format');
        }
      } catch (regexError) {
        console.error('Invalid regex pattern:', validation.regex_pattern);
        errors.push('Invalid validation pattern');
      }
    }
    
    return errors;
  }

  // ==================== HELPER METHODS ====================
  
  /**
   * Check if API is available
   */
  async checkApiHealth() {
    try {
      const response = await api.get('/health/', { timeout: 5000 });
      return { isHealthy: true, data: response.data };
    } catch (error) {
      return { isHealthy: false, error: this.handleError(error) };
    }
  }

  /**
   * Clear all cached data
   */
  clearCache() {
    // Clear localStorage items related to the app
    const keysToRemove = ['authToken', 'user', 'formCache', 'submissionCache'];
    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error(`Failed to remove ${key} from localStorage:`, error);
      }
    });
  }

  /**
   * Get current user from localStorage
   */
  getCurrentUser() {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  /**
   * Set current user in localStorage
   */
  setCurrentUser(user) {
    try {
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Failed to set current user:', error);
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();

// Export default instance
export default apiService;

// Export individual methods for named imports
export const {
  // Form management
  getForms,
  getForm,
  createForm,
  updateForm,
  deleteForm,
  duplicateForm,
  
  // Field management
  addFormField,
  updateFormField,
  deleteFormField,
  getFieldTypes,
  
  // Submission management
  getFormSubmissions,
  getFormSubmission,
  createFormSubmission,
  updateFormSubmission,
  deleteFormSubmission,
  bulkDeleteSubmissions,
  
  // Participants
  getParticipants,
  fetchParticipants,
  
  // Table columns
  getFormTableColumns,
  updateFormTableColumns,
  
  // Statistics
  getFormStatistics,
  getDashboardStats,
  getAggregatedFormData,
  
  // Beneficiary data
  getBeneficiaryData,
  getBeneficiaryStats,
  exportBeneficiaryData,
  searchBeneficiaries,
  
  // Utilities
  uploadFile,
  exportSubmissions,
  validateFormData,
  validatePassword,
  getPasswordValidationStatus,
  
  // Helper methods
  checkApiHealth,
  clearCache,
  getCurrentUser,
  setCurrentUser
} = apiService;