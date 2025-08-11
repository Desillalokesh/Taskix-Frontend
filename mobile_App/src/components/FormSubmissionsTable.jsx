import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  Settings,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckSquare,
  Square,
  X,Clock,
  Menu,
  FileText,
  Users,Globe,User,
  Database,Edit3,Save
} from 'lucide-react';
import apiService from '../apiService';
import { useNavigate } from 'react-router-dom';

const FormSubmissionsTable = () => {
  // State management
  const [forms, setForms] = useState([]);
  const [selectedForm, setSelectedForm] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Column management state
  const [availableColumns, setAvailableColumns] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState([]);
  const [showColumnSettings, setShowColumnSettings] = useState(false);
  
  // Selection state
  const [selectedSubmissions, setSelectedSubmissions] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // Modal states
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Mobile menu state
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Load forms on component mount
  useEffect(() => {
    loadForms();
  }, []);

  // Load submissions when form is selected or filters change
  useEffect(() => {
    if (selectedForm) {
      loadSubmissions();
    }
  }, [selectedForm, currentPage, pageSize, searchTerm, startDate, endDate]);

  // Load forms list
  const loadForms = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllForms();
      setForms(response.results || response);
      setError('');
    } catch (err) {
      setError('Failed to load forms: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load form submissions
  const loadSubmissions = async () => {
    if (!selectedForm) return;
    
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        page_size: pageSize,
        search: searchTerm,
        start_date: startDate,
        end_date: endDate
      };

const response = await apiService.getUserFormSubmissions(selectedForm.id, params);      
      setSubmissions(response.results || []);
      setTotalPages(response.total_pages || 1);
      setTotalCount(response.count || 0);
      
      // Setup columns if not already done
      if (availableColumns.length === 0 && response.results && response.results.length > 0) {
        setupColumns(response.results[0]);
      }
      
      setError('');
    } catch (err) {
      setError('Failed to load submissions: ' + err.message);
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  // Setup available columns based on form fields and submission data
  const setupColumns = (sampleSubmission) => {
    const columns = [
      { key: 'id', label: 'ID', visible: true, type: 'number' },
      { key: 'submitted_at', label: 'Submitted At', visible: true, type: 'datetime' }
    ];

    // Add columns from submitted_data
    if (sampleSubmission.submitted_data) {
      Object.keys(sampleSubmission.submitted_data).forEach(key => {
        columns.push({
          key: `submitted_data.${key}`,
          label: key,
          visible: true,
          type: 'text'
        });
      });
    }

    // Add other available columns
    columns.push(
      { key: 'ip_address', label: 'IP Address', visible: false, type: 'text' }
    );

    setAvailableColumns(columns);
    setVisibleColumns(columns.filter(col => col.visible));
  };

  // Handle form selection
  const handleFormSelect = (form) => {
    setSelectedForm(form);
    setCurrentPage(1);
    setSubmissions([]);
    setSelectedSubmissions([]);
    setSelectAll(false);
    setAvailableColumns([]);
    setVisibleColumns([]);
  };

  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handle date filters
  const handleDateFilter = () => {
    setCurrentPage(1);
    loadSubmissions();
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  // Handle column visibility
  const toggleColumnVisibility = (columnKey) => {
    setVisibleColumns(prev => {
      const column = availableColumns.find(col => col.key === columnKey);
      const isVisible = prev.some(col => col.key === columnKey);
      
      if (isVisible) {
        return prev.filter(col => col.key !== columnKey);
      } else {
        return [...prev, column];
      }
    });
  };

  // Handle row selection
  const handleRowSelect = (submissionId) => {
    setSelectedSubmissions(prev => {
      if (prev.includes(submissionId)) {
        return prev.filter(id => id !== submissionId);
      } else {
        return [...prev, submissionId];
      }
    });
  };

  // Handle select all
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedSubmissions([]);
    } else {
      setSelectedSubmissions(submissions.map(sub => sub.id));
    }
    setSelectAll(!selectAll);
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (!selectedSubmissions.length || !selectedForm) return;
    
    if (!confirm(`Are you sure you want to delete ${selectedSubmissions.length} submissions?`)) {
      return;
    }

    try {
      setLoading(true);
      await apiService.bulkDeleteSubmissions(selectedForm.id, selectedSubmissions);
      setSelectedSubmissions([]);
      setSelectAll(false);
      loadSubmissions();
    } catch (err) {
      setError('Failed to delete submissions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle export
  const handleExport = async (format = 'csv') => {
    if (!selectedForm) return;

    try {
      setLoading(true);
      const params = {
        search: searchTerm,
        start_date: startDate,
        end_date: endDate
      };

      const blob = await apiService.exportSubmissions(selectedForm.id, format, params);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedForm.title}_submissions.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Failed to export submissions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Render cell value based on type and content
  const renderCellValue = (submission, column) => {
    let value;
    
    if (column.key.startsWith('submitted_data.')) {
      const fieldKey = column.key.replace('submitted_data.', '');
      value = submission.submitted_data?.[fieldKey];
    } else {
      value = submission[column.key];
    }

    if (value === null || value === undefined) {
      return <span className="text-slate-400">-</span>;
    }

    switch (column.type) {
      case 'datetime':
        return new Date(value).toLocaleString();
      case 'date':
        return new Date(value).toLocaleDateString();
      case 'number':
        return value.toString();
      default:
        if (typeof value === 'string' && value.startsWith('/media/')) {
          return (
            <a 
              href={value} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 underline font-medium"
            >
              View File
            </a>
          );
        }
        if (Array.isArray(value)) {
          return value.join(', ');
        }
        if (typeof value === 'object') {
          return JSON.stringify(value);
        }
        return value.toString();
    }
  };

  // Handle view submission
  const handleViewSubmission = async (submissionId) => {
    try {
      const submission = await apiService.getSubmissionDetail(selectedForm.id, submissionId);
      setSelectedSubmission(submission);
      setShowViewModal(true);
    } catch (err) {
      setError('Failed to load submission details: ' + err.message);
    }
  };

  // Handle edit submission
  const handleEditSubmission = async (submissionId) => {
    try {
      const submission = await apiService.getSubmissionDetail(selectedForm.id, submissionId);
      setSelectedSubmission(submission);
      setEditFormData(submission.submitted_data || {});
      setShowEditModal(true);
    } catch (err) {
      setError('Failed to load submission for editing: ' + err.message);
    }
  };

  // Handle save edit
  const handleSaveEdit = async () => {
    if (!selectedSubmission) return;
    
    try {
      setLoading(true);
      await apiService.updateSubmission(selectedForm.id, selectedSubmission.id, {
        submitted_data: editFormData
      });
      setShowEditModal(false);
      setSelectedSubmission(null);
      setEditFormData({});
      loadSubmissions(); // Refresh the table
    } catch (err) {
      setError('Failed to update submission: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle single delete
  const handleDeleteSubmission = async (submissionId) => {
    if (!confirm('Are you sure you want to delete this submission?')) {
      return;
    }

    try {
      setLoading(true);
      await apiService.deleteSubmission(selectedForm.id, submissionId);
      loadSubmissions(); // Refresh the table
    } catch (err) {
      setError('Failed to delete submission: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
  <div className="mb-4 sm:mb-0">
    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">
      Form Submissions
    </h1>
    <p className="text-lg text-slate-600">Manage and analyze your form data with ease</p>
  </div>
  <div className="flex items-center space-x-4">
    <button
      onClick={() => navigate('/dashboard')}
      className="flex items-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
    >
      <span>Dashboard</span>
    </button>
    <div className="flex items-center space-x-2 text-sm text-slate-500">
      <Database className="w-4 h-4" />
      <span>{totalCount} Total Records</span>
    </div>
  </div>
</div>

        {/* Form Selection Card */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900">Select Form</h2>
          </div>
          <select
            value={selectedForm?.id || ''}
            onChange={(e) => {
              const form = forms.find(f => f.id === parseInt(e.target.value));
              handleFormSelect(form);
            }}
            className="w-full px-4 py-3 text-lg border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 bg-white"
          >
            <option value="">Choose a form to view submissions...</option>
            {forms.map(form => (
              <option key={form.id} value={form.id}>
                {form.title}
              </option>
            ))}
          </select>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex">
              <div className="flex-shrink-0">
                <X className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            </div>
          </div>
        )}

        {selectedForm && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Total Submissions</p>
                    <p className="text-2xl font-bold text-slate-900">{totalCount}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <CheckSquare className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Selected</p>
                    <p className="text-2xl font-bold text-slate-900">{selectedSubmissions.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
                <div className="flex items-center">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <FileText className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-slate-600">Current Page</p>
                    <p className="text-2xl font-bold text-slate-900">{currentPage}/{totalPages}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Controls Card */}
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 mb-8">
              {/* Mobile Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-200 lg:hidden">
                <h3 className="text-lg font-semibold text-slate-900">Controls</h3>
                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>

              {/* Desktop Controls */}
              <div className="hidden lg:block p-6">
                <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Search submissions..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="pl-10 pr-4 py-3 w-80 border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200"
                      />
                    </div>
                    
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className={`flex items-center space-x-2 px-4 py-3 border rounded-xl transition-all duration-200 font-medium ${
                        showFilters 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-slate-300 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Filter className="w-4 h-4" />
                      <span>Filters</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-3">
                    {selectedSubmissions.length > 0 && (
                      <button
                        onClick={handleBulkDelete}
                        className="flex items-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete ({selectedSubmissions.length})</span>
                      </button>
                    )}
                    
                    <button
                      onClick={() => handleExport('csv')}
                      className="flex items-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export CSV</span>
                    </button>
                    
                    <button
                      onClick={() => setShowColumnSettings(!showColumnSettings)}
                      className={`flex items-center space-x-2 px-4 py-3 border rounded-xl transition-all duration-200 font-medium ${
                        showColumnSettings 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-slate-300 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      <span>Columns</span>
                    </button>
                  </div>
                </div>

                {/* Date Filters */}
                {showFilters && (
                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="text-lg font-semibold text-slate-900 mb-4">Date Filters</h4>
                    <div className="flex flex-wrap gap-4 items-end">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      <button
                        onClick={handleDateFilter}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Apply
                      </button>
                      
                      <button
                        onClick={clearFilters}
                        className="px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                {/* Column Settings */}
                {showColumnSettings && (
                  <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 mt-4">
                    <h4 className="text-lg font-semibold text-slate-900 mb-4">Column Visibility</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {availableColumns.map(column => (
                        <label key={column.key} className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                          <input
                            type="checkbox"
                            checked={visibleColumns.some(col => col.key === column.key)}
                            onChange={() => toggleColumnVisibility(column.key)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                          />
                          <span className="text-sm font-medium text-slate-700">{column.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Controls */}
              {showMobileFilters && (
                <div className="lg:hidden p-6 border-t border-slate-200 space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search submissions..."
                      value={searchTerm}
                      onChange={handleSearch}
                      className="pl-10 pr-4 py-3 w-full border border-slate-300 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleExport('csv')}
                      className="flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export</span>
                    </button>
                    
                    {selectedSubmissions.length > 0 && (
                      <button
                        onClick={handleBulkDelete}
                        className="flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete ({selectedSubmissions.length})</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={handleDateFilter}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                      >
                        Apply Filters
                      </button>
                      <button
                        onClick={clearFilters}
                        className="flex-1 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                  <p className="text-lg font-medium text-slate-900 mb-2">Loading submissions...</p>
                  <p className="text-slate-600">Please wait while we fetch your data</p>
                </div>
              ) : submissions.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
                    <FileText className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-lg font-medium text-slate-900 mb-2">No submissions found</p>
                  <p className="text-slate-600">Try adjusting your search filters or check back later</p>
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-4 text-left">
                            <button 
                              onClick={handleSelectAll}
                              className="p-1 hover:bg-slate-200 rounded transition-colors"
                            >
                              {selectAll ? 
                                <CheckSquare className="w-5 h-5 text-blue-600" /> : 
                                <Square className="w-5 h-5 text-slate-400" />
                              }
                            </button>
                          </th>
                          
                          {visibleColumns.map(column => (
                            <th
                              key={column.key}
                              className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider"
                            >
                              {column.label}
                            </th>
                          ))}
                          
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                        {submissions.map(submission => (
                          <tr 
                            key={submission.id}
                            className={`transition-colors duration-150 ${
                              selectedSubmissions.includes(submission.id) 
                                ? 'bg-blue-50 border-l-4 border-blue-500' 
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => handleRowSelect(submission.id)}
                                className="p-1 hover:bg-slate-200 rounded transition-colors"
                              >
                                {selectedSubmissions.includes(submission.id) ? 
                                  <CheckSquare className="w-5 h-5 text-blue-600" /> : 
                                  <Square className="w-5 h-5 text-slate-400" />
                                }
                              </button>
                            </td>
                            
                            {visibleColumns.map(column => (
                              <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                {renderCellValue(submission, column)}
                              </td>
                            ))}
                            
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-3">
                                <button
                                  onClick={() => handleViewSubmission(submission.id)}
                                  className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all duration-200"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleEditSubmission(submission.id)}
                                  className="p-2 text-green-600 hover:text-green-900 hover:bg-green-100 rounded-lg transition-all duration-200"
                                  title="Edit"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSubmission(submission.id)}
                                  className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-all duration-200"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile/Tablet Cards */}
                  <div className="lg:hidden">
                    <div className="p-4 bg-slate-50 border-b border-slate-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <button 
                            onClick={handleSelectAll}
                            className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
                          >
                            {selectAll ? 
                              <CheckSquare className="w-5 h-5 text-blue-600" /> : 
                              <Square className="w-5 h-5 text-slate-400" />
                            }
                          </button>
                          <span className="text-sm font-medium text-slate-700">
                            Select All ({submissions.length})
                          </span>
                        </div>
                        {selectedSubmissions.length > 0 && (
                          <span className="text-sm text-blue-600 font-medium">
                            {selectedSubmissions.length} selected
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="divide-y divide-slate-200">
                      {submissions.map(submission => (
                        <div 
                          key={submission.id}
                          className={`p-4 transition-all duration-200 ${
                            selectedSubmissions.includes(submission.id) 
                              ? 'bg-blue-50 border-l-4 border-blue-500' 
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <button 
                                onClick={() => handleRowSelect(submission.id)}
                                className="p-1 hover:bg-slate-200 rounded transition-colors"
                              >
                                {selectedSubmissions.includes(submission.id) ? 
                                  <CheckSquare className="w-5 h-5 text-blue-600" /> : 
                                  <Square className="w-5 h-5 text-slate-400" />
                                }
                              </button>
                              <div>
                                <p className="text-sm font-semibold text-slate-900">ID: {submission.id}</p>
                                <p className="text-xs text-slate-600">
                                  {new Date(submission.submitted_at).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleViewSubmission(submission.id)}
                                className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all duration-200"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEditSubmission(submission.id)}
                                className="p-2 text-green-600 hover:text-green-900 hover:bg-green-100 rounded-lg transition-all duration-200"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteSubmission(submission.id)}
                                className="p-2 text-red-600 hover:text-red-900 hover:bg-red-100 rounded-lg transition-all duration-200"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            {visibleColumns.slice(2, 5).map(column => (
                              <div key={column.key} className="flex justify-between items-center">
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                                  {column.label}
                                </span>
                                <span className="text-sm text-slate-900 text-right max-w-48 truncate">
                                  {renderCellValue(submission, column)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pagination */}
                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                      <div className="flex items-center space-x-2 text-sm text-slate-700">
                        <span>
                          Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalCount)} of {totalCount} results
                        </span>
                        <select
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(parseInt(e.target.value));
                            setCurrentPage(1);
                          }}
                          className="ml-2 px-3 py-1 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value={10}>10 per page</option>
                          <option value={25}>25 per page</option>
                          <option value={50}>50 per page</option>
                          <option value={100}>100 per page</option>
                        </select>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="flex items-center px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4 mr-1" />
                          Previous
                        </button>
                        
                        <div className="flex items-center space-x-1">
                          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                              pageNum = i + 1;
                            } else if (currentPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                              pageNum = totalPages - 4 + i;
                            } else {
                              pageNum = currentPage - 2 + i;
                            }
                            
                            return (
                              <button
                                key={pageNum}
                                onClick={() => setCurrentPage(pageNum)}
                                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                                  currentPage === pageNum
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {pageNum}
                              </button>
                            );
                          })}
                        </div>
                        
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="flex items-center px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white transition-colors"
                        >
                          Next
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* View Modal */}
{showViewModal && selectedSubmission && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
    <div className="bg-white rounded-3xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 ease-out scale-100 opacity-100 animate-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 p-6 sm:p-8">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-white">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Submission Details</h2>
            <div className="flex flex-wrap items-center gap-3 text-blue-100">
              <span className="flex items-center gap-1.5 text-sm font-medium bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
                <FileText className="w-4 h-4" />
                ID: {selectedSubmission.id}
              </span>
              <span className="flex items-center gap-1.5 text-sm font-medium bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
                <Clock className="w-4 h-4" />
                {new Date(selectedSubmission.submitted_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowViewModal(false)}
            className="self-end sm:self-auto p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-2xl transition-all duration-200 backdrop-blur-sm group"
          >
            <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-200" />
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 sm:p-8 overflow-y-auto max-h-[calc(95vh-180px)]">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          {/* Submission Info */}
          <div className="xl:col-span-1">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-2xl border border-slate-200 h-fit">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full"></div>
                Submission Info
              </h3>
              <div className="space-y-5">
                <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <div className="p-2.5 bg-blue-50 rounded-xl">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-semibold text-slate-600 block mb-1">Submitted At</span>
                    <p className="font-bold text-slate-900 text-base break-words">
                      {new Date(selectedSubmission.submitted_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                {selectedSubmission.submitted_by_name && (
                  <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div className="p-2.5 bg-green-50 rounded-xl">
                      <User className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-semibold text-slate-600 block mb-1">Submitted By</span>
                      <p className="font-bold text-slate-900 text-base break-words">
                        {selectedSubmission.submitted_by_name}
                      </p>
                    </div>
                  </div>
                )}
                
                {selectedSubmission.ip_address && (
                  <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div className="p-2.5 bg-purple-50 rounded-xl">
                      <Globe className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-semibold text-slate-600 block mb-1">IP Address</span>
                      <p className="font-bold text-slate-900 text-base break-words font-mono">
                        {selectedSubmission.ip_address}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Form Data */}
          <div className="xl:col-span-2">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-2xl border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <div className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></div>
                Form Data
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {Object.entries(selectedSubmission.submitted_data || {}).map(([key, value], index) => (
                  <div 
                    key={key} 
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 group"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-slate-200 transition-colors duration-200 flex-shrink-0">
                        <Database className="w-4 h-4 text-slate-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-bold text-slate-700 block mb-2 uppercase tracking-wider">
                          {key}
                        </span>
                        <div className="text-slate-900 font-medium text-base leading-relaxed break-words">
                          {value}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-6 bg-slate-50 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-sm text-slate-600 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Last updated: {new Date().toLocaleString()}
          </div>
          <button
            onClick={() => setShowViewModal(false)}
            className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{/* Edit Modal */}
{showEditModal && selectedSubmission && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
    <div className="bg-white rounded-3xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 ease-out scale-100 opacity-100 animate-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-6 sm:p-8">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-white">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2 flex items-center gap-3">
              <Edit3 className="w-8 h-8" />
              Edit Submission
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-emerald-100">
              <span className="flex items-center gap-1.5 text-sm font-medium bg-white/20 px-3 py-1.5 rounded-full backdrop-blur-sm">
                <FileText className="w-4 h-4" />
                ID: {selectedSubmission.id}
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowEditModal(false)}
            className="self-end sm:self-auto p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-2xl transition-all duration-200 backdrop-blur-sm group"
          >
            <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-200" />
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 sm:p-8 overflow-y-auto max-h-[calc(95vh-240px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(editFormData).map(([key, value], index) => (
            <div 
              key={key}
              className="group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <label className="block text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                <div className="w-1.5 h-6 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></div>
                {key}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={value || ''}
                  onChange={(e) => setEditFormData(prev => ({
                    ...prev,
                    [key]: e.target.value
                  }))}
                  className="w-full px-5 py-4 border-2 border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all duration-200 text-slate-900 font-medium placeholder-slate-400 bg-white hover:border-slate-300 group-hover:shadow-lg"
                  placeholder={`Enter ${key.toLowerCase()}...`}
                />
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                  <Edit3 className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors duration-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-6 sm:p-8 border-t border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
        <div className="flex flex-col sm:flex-row justify-end gap-4">
          <button
            onClick={() => setShowEditModal(false)}
            className="px-8 py-4 border-2 border-slate-300 text-slate-700 rounded-2xl hover:bg-slate-100 hover:border-slate-400 transition-all duration-200 font-bold text-base shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveEdit}
            className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 font-bold text-base shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5 flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default FormSubmissionsTable;