
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;

class ApiService {
  constructor() {
    this.token = localStorage.getItem('userToken');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('userToken', token);
  }

  removeToken() {
    this.token = null;
    localStorage.removeItem('userToken');
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (this.token) {
      headers['Authorization'] = `Token ${this.token}`;
    }
    
    return headers;
  }

  async makeRequest(url, options = {}) {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        ...options,
        headers: {
          ...this.getHeaders(),
          ...options.headers,
        },
      });

   
      let data = null;
      if (response.headers.get('content-type')?.includes('application/json')) {
        const text = await response.text();
        if (text) {
          data = JSON.parse(text);
        }
      }

      if (!response.ok) {
        throw new Error(data?.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async login(username, password) {
    const data = await this.makeRequest('/user/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    
    if (data.token) {
      this.setToken(data.token);
    }
    
    return data;
  }

  async logout() {
    try {
      await this.makeRequest('/user/logout/', {
        method: 'POST',
      });
    } finally {
      this.removeToken();
    }
  }

  async getUserProfile() {
    return await this.makeRequest('/user/profile/');
  }

  async getUserDashboard() {
    return await this.makeRequest('/user/dashboard/');
  }

  async getUserFormDetail(formId) {
    return await this.makeRequest(`/user/forms/${formId}/`);
  }
  async getUserFormSubmissions(formId, params = {}) {
  const queryParams = new URLSearchParams();
  
  if (params.page) queryParams.append('page', params.page);
  if (params.page_size) queryParams.append('page_size', params.page_size);
  if (params.start_date) queryParams.append('start_date', params.start_date);
  if (params.end_date) queryParams.append('end_date', params.end_date);
  if (params.search) queryParams.append('search', params.search);
  
  const queryString = queryParams.toString();
  const url = `/user/forms/${formId}/submissions/${queryString ? `?${queryString}` : ''}`;
  
  return await this.makeRequest(url);
}

  async submitForm(formId, formData) {
    return await this.makeRequest(`/user/forms/${formId}/submit/`, {
      method: 'POST',
      body: JSON.stringify(formData),
    });
  }

  async getAllForms() {
    return await this.makeRequest('/forms/');
  }

  async getFormDetail(formId) {
    return await this.makeRequest(`/forms/${formId}/`);
  }

  async getFormSubmissions(formId, params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page);
    if (params.page_size) queryParams.append('page_size', params.page_size);
    if (params.start_date) queryParams.append('start_date', params.start_date);
    if (params.end_date) queryParams.append('end_date', params.end_date);
    if (params.search) queryParams.append('search', params.search);
    
    const queryString = queryParams.toString();
    const url = `/forms/${formId}/submissions/${queryString ? `?${queryString}` : ''}`;
    
    return await this.makeRequest(url);
  }

  async getSubmissionDetail(formId, submissionId) {
    return await this.makeRequest(`/forms/${formId}/submissions/${submissionId}/`);
  }

  async updateSubmission(formId, submissionId, data) {
    return await this.makeRequest(`/forms/${formId}/submissions/${submissionId}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSubmission(formId, submissionId) {
    return await this.makeRequest(`/forms/${formId}/submissions/${submissionId}/`, {
      method: 'DELETE',
    });
  }

  async bulkDeleteSubmissions(formId, submissionIds) {
    return await this.makeRequest(`/forms/${formId}/submissions/bulk-delete/`, {
      method: 'POST',
      body: JSON.stringify({ submission_ids: submissionIds }),
    });
  }

  
  async getTableColumns(formId) {
    return await this.makeRequest(`/forms/${formId}/table-columns/`);
  }

  async updateTableColumns(formId, columns) {
    return await this.makeRequest(`/forms/${formId}/table-columns/`, {
      method: 'PUT',
      body: JSON.stringify({ columns }),
    });
  }

  
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload/`, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${this.token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data;
  }


  async exportSubmissions(formId, format = 'csv', params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.start_date) queryParams.append('start_date', params.start_date);
    if (params.end_date) queryParams.append('end_date', params.end_date);
    if (params.search) queryParams.append('search', params.search);
    queryParams.append('format', format);
    
    const queryString = queryParams.toString();
    const url = `/forms/${formId}/export/${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(`${API_BASE_URL}${url}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Export failed');
    }

    return response.blob();
  }
}

export default new ApiService();