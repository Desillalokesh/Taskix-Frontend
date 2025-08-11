const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ;


class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    try {
      const token = this.getToken();
      return {
        'Accept': 'application/json',
        'Content-Type': 'application/json', 
        ...(token && { Authorization: `Token ${token}` }),
      };
    } catch (error) {
      console.warn('Failed to get auth headers:', error);
      return {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      };
    }
  }

  async request(endpoint, { method = 'GET', body = null, headers = {}, timeout = 30000 } = {}) {
    if (!endpoint) {
      throw new Error('API endpoint is required');
    }

    // Avoid calls with undefined in URL
    if (endpoint.includes('undefined') || endpoint.includes('null')) {
      throw new Error(`Invalid API endpoint with undefined/null ID: ${endpoint}`);
    }

    const url = `${this.baseURL}${endpoint}`;

    const config = {
      method,
      headers: {
        ...this.getAuthHeaders(),
        ...headers,
      },
    };

    if (body) {
      if (body instanceof FormData) {
        // If it's FormData, remove Content-Type so browser sets it
        delete config.headers['Content-Type'];
        config.body = body;
      } else {
        config.body = JSON.stringify(body);
      }
    }

    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    config.signal = controller.signal;

    try {
      const response = await fetch(url, config);
      clearTimeout(timeoutId);
      
      const text = await response.text();
      let data = null;

      if (text) {
        try {
          data = JSON.parse(text);
        } catch (jsonError) {
          // If it's not JSON, it might be plain text error
          console.warn('Response is not valid JSON:', text);
          data = { message: text };
        }
      }

      if (response.status === 401) {
        this.removeToken();
        this.removeUser();
        // Check if window object exists (for SSR compatibility)
        if (typeof window !== 'undefined' && window.location) {
          window.location.href = '/login';
        }
        throw new Error('Session expired. Please log in again.');
      }

      if (!response.ok) {
        console.error('Full API error response:', data);
        const errorMessage = this.extractErrorMessage(data, response.status);
        throw new Error(errorMessage);
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - please try again');
      }
      
      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        throw new Error('Network error - please check your connection');
      }
      
      console.error('API Error:', error.message);
      throw error;
    }
  }

  extractErrorMessage(data, status) {
    if (!data) return `HTTP ${status} Error`;
    
    // Handle different error response formats
    if (typeof data === 'string') return data;
    if (data.detail) return data.detail;
    if (data.message) return data.message;
    if (data.error) return data.error;
    
    // Handle validation errors
    if (data.errors && Array.isArray(data.errors)) {
      return data.errors.join(', ');
    }
    
    // Handle field validation errors
    if (typeof data === 'object') {
      const fieldErrors = [];
      for (const [field, errors] of Object.entries(data)) {
        if (Array.isArray(errors)) {
          fieldErrors.push(`${field}: ${errors.join(', ')}`);
        } else if (typeof errors === 'string') {
          fieldErrors.push(`${field}: ${errors}`);
        }
      }
      if (fieldErrors.length > 0) {
        return fieldErrors.join('; ');
      }
    }
    
    return JSON.stringify(data);
  }

  async adminLogin(credentials) {
    const response = await this.request('/admin/login/', {
      method: 'POST',
      body: credentials,
    });

    if (response.token) {
      this.setToken(response.token);
      this.setUser(response.user || {});
    }

    return response;
  }

  async adminLogout() {
    try {
      await this.request('/admin/logout/', { method: 'POST' });
    } catch (error) {
      console.warn('Logout request failed, clearing local storage anyway:', error);
    } finally {
      // Always clear local storage on logout
      this.removeToken();
      this.removeUser();
    }
  }

  async getAdminProfile() {
    return this.request('/admin/profile/');
  }

  // Dashboard
  async getDashboardStats() {
    return this.request('/admin/dashboard/');
  }

  async getCommunities() {
    return this.request('/admin/communities/');
  }

  // Admin User
  async fetchUsers(filters = {}) {
    try {
      const validFilters = Object.entries(filters || {})
        .filter(([_, value]) => value !== null && value !== undefined && value !== '')
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
      
      const query = new URLSearchParams(validFilters).toString();
      return await this.request(`/admin/users/${query ? `?${query}` : ''}`);
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async createUser(userData) {
  return this.request('/admin/users/', {
    method: 'POST',
    body: {
      ...userData,
      role_id: userData.role_id || null,
    },
  });
}
async updateUser(id, userData) {
  if (!id) throw new Error('User ID is required for update');
  return this.request(`/admin/users/${id}/`, {
    method: 'PUT',
    body: {
      ...userData,
      role_id: userData.role_id || null,
    },
  });
}
async getDesignationChoices() {
  return this.request('/admin/designation-choices/');
}
  async deleteUser(id) {
    if (!id) throw new Error('User ID is required for delete');
    return this.request(`/admin/users/${id}/`, { method: 'DELETE' });
  }

  async getUserById(id) {
    if (!id) throw new Error('User ID is required');
    return this.request(`/admin/users/${id}/`);
  }
// Add additional permissions to user
async addUserAdditionalPermissions(userId, permissionIds) {
  if (!userId) throw new Error('User ID is required to add permissions');
  return this.request(`/admin/users/${userId}/permissions/`, {
    method: 'POST',
    body: { permissions: permissionIds },
  });
}
  // Roles
  async fetchRoles() {
    return this.request('/admin/roles/');
  }

 async createRole(roleData) {
  return this.request('/admin/roles/', {
    method: 'POST',
    body: {
      name: roleData.name,
      description: roleData.description || '',
      permission_ids: roleData.permissions || [],
    },
  });
}

async updateRole(id, roleData) {
  if (!id) throw new Error('Role ID is required for update');
  return this.request(`/admin/roles/${id}/`, {
    method: 'PUT',
    body: {
      name: roleData.name,
      description: roleData.description || '',
      permission_ids: roleData.permissions || [],
    },
  });
}

  async deleteRole(id) {
    if (!id) throw new Error('Role ID is required for delete');
    return this.request(`/admin/roles/${id}/`, { method: 'DELETE' });
  }

  async getRole(id) {
    if (!id) throw new Error('Role ID is required');
    return this.request(`/admin/roles/${id}/`);
  }

  async assignPermissionsToRole(roleId, permissionIds) {
    if (!roleId) throw new Error('Role ID is required to assign permissions');
    return this.request(`/admin/roles/${roleId}/permissions/`, {
      method: 'POST',
      body: { permissions: permissionIds },
    });
  }
async getRolePermissions(roleId) {
  if (!roleId) throw new Error('Role ID is required');
  return this.request(`/admin/roles/${roleId}/permissions/`);
}

  async fetchPermissions() {
    return this.request('/admin/permissions/');
  }

  async getDonors() {
    return this.request('/donors/');
  }

  async createDonor(donorData) {
    return this.request('/donors/', {
      method: 'POST',
      body: donorData,
    });
  }
async updateDonor(id, donorData) {
  if (!id) throw new Error('Donor ID is required for update');
  return this.request(`/donors/${id}/`, {
    method: 'PUT',
    body: donorData,
  });
}

  async deleteDonor(id) {
    if (!id) throw new Error('Donor ID is required for delete');
    return this.request(`/donors/${id}/`, { method: 'DELETE' });
  }

  // Projects
  async fetchProjects(filters = {}) {
    try {
      const validFilters = Object.entries(filters || {})
        .filter(([_, value]) => value !== null && value !== undefined && value !== '')
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
      
      const query = new URLSearchParams(validFilters).toString();
      return await this.request(`/new_projects/${query ? `?${query}` : ''}`);
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  }

  async getProject(id) {
    if (!id) throw new Error('Project ID is required');
    return this.request(`/new_projects/${id}/`);
  }

  async createProject(projectData) {
    return this.request('/new_projects/', {
      method: 'POST',
      body: projectData,
    });
  }

  async updateProject(id, projectData) {
    if (!id) throw new Error('Project ID is required for update');
    return this.request(`/new_projects/${id}/`, {
      method: 'PUT',
      body: projectData,
    });
  }

  async deleteProject(id) {
    if (!id) throw new Error('Project ID is required for delete');
    return this.request(`/new_projects/${id}/`, { method: 'DELETE' });
  }

  async fetchProjectOwners() {
    return this.request('/project_owners/');
  }

  async fetchProjectById(id) {
    if (!id) throw new Error('Project ID is required');
    return this.request(`/new_projects/${id}/`);
  }

  // Indicators
  async fetchIndicators(projectId) {
    if (!projectId) throw new Error('Project ID is required to fetch indicators');
    return this.request(`/projects/${projectId}/indicators/`);
  }

  async createIndicator(projectId, indicatorData) {
    if (!projectId) throw new Error('Project ID is required to create indicator');
    return this.request(`/projects/${projectId}/indicators/`, {
      method: 'POST',
      body: indicatorData,
    });
  }

  async fetchOrganizationLevels() {
    console.log('Fetching organization levels...');
    const data = await this.request('/admin/hierarchy/organization-levels/');
    console.log('Organization levels fetched:', data);
    return data;
  }

  async fetchUsersAndLevels() {
    return this.request('/indicators/assign-data/');
  }

  // Update indicator
  async updateIndicator(id, indicatorData) {
    if (!id) throw new Error('Indicator ID is required for update');
    return this.request(`/indicators/${id}/`, {
      method: 'PUT',
      body: indicatorData,
    });
  }

  // Delete indicator
  async deleteIndicator(id) {
    if (!id) throw new Error('Indicator ID is required for delete');
    return this.request(`/indicators/${id}/`, {
      method: 'DELETE',
    });
  }

  // Fetch assignments for an indicator
  async fetchIndicatorAssignments(indicatorId) {
    if (!indicatorId) throw new Error('Indicator ID is required to fetch assignments');
    return this.request(`/indicators/${indicatorId}/assignments/`);
  }

  // Check if indicator ID is valid (only if route exists)
  async checkIndicatorIdValid(indicatorId) {
    if (!indicatorId) throw new Error('Indicator ID is required');
    return this.request(`/indicators/check/${indicatorId}/`);
  }

  // Fetch single indicator by ID
  async getIndicatorById(id) {
    if (!id) throw new Error('Indicator ID is required');
    return this.request(`/indicators/${id}/`);
  }

  // Assign user to indicator
  async assignUserToIndicator(indicatorId, assignmentData) {
    if (!indicatorId) throw new Error('Indicator ID is required');
    
    // Add the is_initial_assignment flag for initial assignments
    const payload = {
      ...assignmentData,
      is_initial_assignment: true
    };
    
    return this.request(`/assignments/indicator/${indicatorId}/`, {
      method: 'POST',
      body: payload,
    });
  }
async fetchDynamicForms(filters = {}) {
  try {
    const validFilters = Object.entries(filters || {})
      .filter(([_, value]) => value !== null && value !== undefined && value !== '')
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
    
    const query = new URLSearchParams(validFilters).toString();
    return await this.request(`/forms/${query ? `?${query}` : ''}`);
  } catch (error) {
    console.error('Error fetching dynamic forms:', error);
    throw error;
  }
}
// Get all users and forms for form assignment page

// Get all users and forms for form assignment page
 async getFormAssignmentPageData() {
  return this.request('/admin/form-assignments/data/');
}


  // Assign multiple forms to a user
async assignFormsToUser(userId, formIds) {
  if (!userId) throw new Error('User ID is required to assign forms');
  if (!Array.isArray(formIds)) throw new Error('Form IDs must be an array');
  
  console.log('Assigning forms:', { userId, formIds });
  
  // FIXED: Remove the extra '/assign' from the URL path
  return this.request('/admin/form-assignments/', {
    method: 'POST',
    body: {
      user_id: userId,
      form_ids: formIds
    }
  });
}

  // Get all form assignments
async getAllFormAssignments() {
  return this.request('/admin/form-assignments/');
}

// Remove a form assignment
async removeFormAssignment(assignmentId) {
  if (!assignmentId) throw new Error('Assignment ID is required for removal');
  return this.request(`/admin/form-assignments/${assignmentId}/remove/`, {
    method: 'DELETE'
  });
}

// Get forms assigned to a specific user (admin view)
async getUserAssignedForms(userId) {
  if (!userId) throw new Error('User ID is required to fetch assigned forms');
  return this.request(`/admin/users/${userId}/forms/`);
}
  // Get all participants for form creation
  async getParticipants() {
    return this.request('/participants/');
  }

  // Get form field types
  async getFormFieldTypes() {
    return this.request('/forms/field-types/');
  }

  // Create dynamic form
  async createDynamicForm(formData) {
    return this.request('/forms/', {
      method: 'POST',
      body: formData
    });
  }

  // Get dynamic form by ID
  async getDynamicForm(formId) {
    if (!formId) throw new Error('Form ID is required');
    return this.request(`/forms/${formId}/`);
  }
// Get all users for form assignment dropdown
async getUsersForFormAssignment() {
  return this.request('/admin/form-assignments/data/');
}

// Get all forms assigned to users (admin view)
async getAllFormAssignments() {
  return this.request('/admin/form-assignments/');
}

// Get forms assigned to specific user (admin viewing)
async getFormsAssignedToUser(userId) {
  if (!userId) throw new Error('User ID is required');
  return this.request(`/admin/users/${userId}/forms/`);
}
  // Update dynamic form
  async updateDynamicForm(formId, formData) {
    if (!formId) throw new Error('Form ID is required for update');
    return this.request(`/forms/${formId}/`, {
      method: 'PUT',
      body: formData
    });
  }

  // Delete dynamic form
  async deleteDynamicForm(formId) {
    if (!formId) throw new Error('Form ID is required for delete');
    return this.request(`/forms/${formId}/`, {
      method: 'DELETE'
    });
  }

  // Add field to form
  async addFormField(formId, fieldData) {
    if (!formId) throw new Error('Form ID is required to add field');
    return this.request(`/forms/${formId}/fields/`, {
      method: 'POST',
      body: fieldData
    });
  }

  // Update form field
  async updateFormField(formId, fieldId, fieldData) {
    if (!formId) throw new Error('Form ID is required to update field');
    if (!fieldId) throw new Error('Field ID is required to update field');
    return this.request(`/forms/${formId}/fields/${fieldId}/`, {
      method: 'PUT',
      body: fieldData
    });
  }

  // Delete form field
  async deleteFormField(formId, fieldId) {
    if (!formId) throw new Error('Form ID is required to delete field');
    if (!fieldId) throw new Error('Field ID is required to delete field');
    return this.request(`/forms/${formId}/fields/${fieldId}/`, {
      method: 'DELETE'
    });
  }

  // Get form submissions
  async getFormSubmissions(formId, filters = {}) {
    if (!formId) throw new Error('Form ID is required to fetch submissions');
    
    const validFilters = Object.entries(filters || {})
      .filter(([_, value]) => value !== null && value !== undefined && value !== '')
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});
    
    const query = new URLSearchParams(validFilters).toString();
    return this.request(`/forms/${formId}/submissions/${query ? `?${query}` : ''}`);
  }

  // Get single submission
  async getFormSubmission(formId, submissionId) {
    if (!formId) throw new Error('Form ID is required');
    if (!submissionId) throw new Error('Submission ID is required');
    return this.request(`/forms/${formId}/submissions/${submissionId}/`);
  }

  // Update form submission
  async updateFormSubmission(formId, submissionId, submissionData) {
    if (!formId) throw new Error('Form ID is required');
    if (!submissionId) throw new Error('Submission ID is required');
    return this.request(`/forms/${formId}/submissions/${submissionId}/`, {
      method: 'PUT',
      body: submissionData
    });
  }

  // Delete form submission
  async deleteFormSubmission(formId, submissionId) {
    if (!formId) throw new Error('Form ID is required');
    if (!submissionId) throw new Error('Submission ID is required');
    return this.request(`/forms/${formId}/submissions/${submissionId}/`, {
      method: 'DELETE'
    });
  }

  // Bulk delete submissions
  async bulkDeleteSubmissions(formId, submissionIds) {
    if (!formId) throw new Error('Form ID is required');
    if (!Array.isArray(submissionIds) || submissionIds.length === 0) {
      throw new Error('Submission IDs array is required');
    }
    return this.request(`/forms/${formId}/submissions/bulk-delete/`, {
      method: 'POST',
      body: { submission_ids: submissionIds }
    });
  }

  // Duplicate form
  async duplicateForm(formId) {
    if (!formId) throw new Error('Form ID is required to duplicate');
    return this.request(`/forms/${formId}/duplicate/`, {
      method: 'POST'
    });
  }

  // Upload file for forms
  async uploadFile(file) {
    if (!file) throw new Error('File is required for upload');
    
    const formData = new FormData();
    formData.append('file', file);
    
    return this.request('/upload-file/', {
      method: 'POST',
      body: formData,
      headers: {} // Let browser set Content-Type for FormData
    });
  }

  async fetchAllIndicators() {
    return this.request('/indicators/all/');
  }

  async getUserAssignmentById(assignmentId) {
    if (!assignmentId) throw new Error('Assignment ID is required');
    return this.request(`/assignments/${assignmentId}/`);
  }

  async updateUserAssignment(assignmentId, data) {
    if (!assignmentId) throw new Error('Assignment ID is required for update');
    return this.request(`/assignments/${assignmentId}/`, {
      method: 'PUT',
      body: data,
    });
  }

  async deleteUserAssignment(id) {
    if (!id) throw new Error('Assignment ID is required for delete');
    return this.request(`/assignments/${id}/`, { method: 'DELETE' });
  }

  // Hierarchical Location APIs
  async getStates() {
    return this.request('/locations/states/');
  }

  async getDistricts(stateId) {
    if (!stateId) throw new Error('State ID is required');
    return this.request(`/locations/districts/${stateId}/`);
  }

  async getBlocks(districtId) {
    if (!districtId) throw new Error('District ID is required');
    return this.request(`/locations/blocks/${districtId}/`);
  }

  async getGramPanchayats(blockId) {
    if (!blockId) throw new Error('Block ID is required');
    return this.request(`/locations/gram-panchayats/${blockId}/`);
  }

  async getVillages(gramPanchayatId) {
    if (!gramPanchayatId) throw new Error('Gram Panchayat ID is required');
    return this.request(`/locations/villages/${gramPanchayatId}/`);
  }

  async getUserAccessibleLocations(userId) {
    if (!userId) throw new Error('User ID is required to fetch accessible locations');
    return this.request(`/users/${userId}/accessible-locations/`);
  }

  async getOrganizationLevels() {
    return await this.request('/organization-levels/');
  }

  // Fetch all permissions with app_label, model, codename
  async fetchAllPermissions() {
    return this.request('/admin/permissions/');
  }

  // Fetch all permission labels (custom labels)
  async fetchPermissionLabels() {
    return this.request('/admin/permissions/label/');
  }

  // Update multiple permission labels (PUT)
  async updatePermissionLabels(labelData) {
    return this.request('/admin/permissions/label/', {
      method: 'PUT',
      body: labelData,
    });
  }

  // Fetch direct + group permissions for a user
  async fetchUserPermissions(userId) {
    if (!userId) throw new Error('User ID is required to fetch permissions');
    return this.request(`/admin/users/${userId}/permissions/`);
  }
// Get all effective permissions for a user (role + additional)
async getUserAllPermissions(userId) {
  if (!userId) throw new Error('User ID is required to fetch all permissions');
  return this.request(`/admin/users/${userId}/all-permissions/`);
}

// Get available roles (simplified list for dropdowns)
async getAvailableRoles() {
  return this.request('/admin/hierarchy/available-roles/');
}

  // Update a user's direct permissions
  async updateUserPermissions(userId, permissionIds) {
  if (!userId) throw new Error('User ID is required to update permissions');
  return this.request(`/admin/users/${userId}/permissions/`, {
    method: 'PUT',
    body: { additional_permissions: permissionIds },
  });
}


  async updateUserAssignmentWithLocation(assignmentId, assignmentData) {
    if (!assignmentId) throw new Error('Assignment ID is required for update');
    
    // For location updates, don't set is_initial_assignment flag
    return this.request(`/assignments/${assignmentId}/`, {
      method: 'PUT',
      body: assignmentData,
    });
  }

  async fetchAdminUsers() {
    try {
      return await this.request('/admin/view-admins/', {
        method: 'GET',
      });
    } catch (error) {
      console.error('Error fetching admin users:', error);
      throw error;
    }
  }

  // Create a new admin user
  async createAdminUser(adminData) {
    try {
      // Validate required fields
      if (!adminData || typeof adminData !== 'object') {
        throw new Error('Admin data is required');
      }
      
      if (!adminData.username || !adminData.email || !adminData.password) {
        throw new Error('Username, email, and password are required');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(adminData.email)) {
        throw new Error('Please provide a valid email address');
      }

      return await this.request('/admin/view-admins/', {
        method: 'POST',
        body: adminData,
      });
    } catch (error) {
      console.error('Error creating admin user:', error);
      throw error;
    }
  }

  // Get a specific admin user by ID
  async getAdminUserById(id) {
    try {
      if (!id) throw new Error('Admin user ID is required');
      return await this.request(`/admin/view-admins/${id}/`);
    } catch (error) {
      console.error('Error fetching admin user:', error);
      throw error;
    }
  }

  // Update a specific admin user
  async updateAdminUser(id, adminData) {
    try {
      if (!id) throw new Error('Admin user ID is required for update');
      
      // Remove password if it's empty for updates
      const updateData = { ...adminData };
      if (!updateData.password) {
        delete updateData.password;
      }

      return await this.request(`/admin/view-admins/${id}/`, {
        method: 'PUT',
        body: updateData,
      });
    } catch (error) {
      console.error('Error updating admin user:', error);
      throw error;
    }
  }

  // Delete a specific admin user
  async deleteAdminUser(id) {
    try {
      if (!id) throw new Error('Admin user ID is required for deletion');
      return await this.request(`/admin/view-admins/${id}/delete/`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting admin user:', error);
      throw error;
    }
  }

  async fetchHierarchies() {
    return this.request('/admin/hierarchy/');
  }

  async deleteHierarchy(id) {
    if (!id) throw new Error('Hierarchy ID is required for delete');
    return this.request(`/admin/hierarchy/${id}/`, { method: 'DELETE' });
  }

  async patchHierarchy(id, updateData) {
    if (!id) throw new Error('Hierarchy ID is required for update');
    return this.request(`/admin/hierarchy/${id}/`, {
      method: 'PATCH',
      body: updateData,
    });
  }

  async getHierarchyWithRoles(id) {
    if (!id) throw new Error('Hierarchy ID is required');
    return this.request(`/admin/hierarchy/${id}/`);
  }

  async createHierarchyWithRoles(hierarchyData) {
    return this.request('/admin/hierarchy/', {
      method: 'POST',
      body: hierarchyData,
    });
  }

  async updateHierarchyWithRoles(id, hierarchyData) {
    if (!id) throw new Error('Hierarchy ID is required for update');
    return this.request(`/admin/hierarchy/${id}/`, {
      method: 'PUT',
      body: hierarchyData,
    });
  }

  async fetchParentLevels() {
    return this.request('/admin/hierarchy/parent-levels/');
  }

  async checkAdminExists() {
    return this.request('/admin/check-admin-exists/');
  }

  async createFirstAdmin(adminData) {
    return this.request('/admin/create-first-admin/', {
      method: 'POST',
      body: adminData,
    });
  }

  setToken(token) {
    try {
      if (!token) {
        console.warn('Attempting to set empty token');
        return;
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('adminToken', token);
      }
    } catch (error) {
      console.error('Failed to set token in localStorage:', error);
    }
  }

  getToken() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const token = localStorage.getItem('adminToken');
        return token;
      }
    } catch (error) {
      console.error('Failed to get token from localStorage:', error);
    }
    return null;
  }

  removeToken() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('adminToken');
      }
    } catch (error) {
      console.error('Failed to remove token from localStorage:', error);
    }
  }

  setUser(user) {
    try {
      if (!user) {
        console.warn('Attempting to set empty user');
        return;
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('adminUser', JSON.stringify(user));
      }
    } catch (error) {
      console.error('Failed to set user in localStorage:', error);
    }
  }

  getUser() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const user = localStorage.getItem('adminUser');
        return user ? JSON.parse(user) : null;
      }
    } catch (error) {
      console.error('Failed to get user from localStorage:', error);
      this.removeUser();
    }
    return null;
  }

  removeUser() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('adminUser');
      }
    } catch (error) {
      console.error('Failed to remove user from localStorage:', error);
    }
  }

  isAuthenticated() {
    try {
      const token = this.getToken();
      return !!token && token.length > 0;
    } catch (error) {
      console.error('Error checking authentication status:', error);
      return false;
    }
  }

  clearAllData() {
    try {
      this.removeToken();
      this.removeUser();
      console.log('All stored data cleared');
    } catch (error) {
      console.error('Error clearing stored data:', error);
    }
  }

  isLocalStorageAvailable() {
    try {
      if (typeof window === 'undefined') return false;
      const test = '__localStorage_test__';
      localStorage.setItem(test, 'test');
      localStorage.removeItem(test);
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default new ApiService();