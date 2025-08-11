import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../form-table/apiService';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const LocationConfig = () => {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  // Listen for theme changes
  useEffect(() => {
    const updateTheme = () => {
      const currentTheme = localStorage.getItem('theme') === 'dark';
      setIsDark(currentTheme);
    };

    // Listen for storage changes (when theme is changed in other components)
    window.addEventListener('storage', updateTheme);
    
    // Listen for theme attribute changes on document
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
          updateTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    // Initial check
    updateTheme();

    return () => {
      window.removeEventListener('storage', updateTheme);
      observer.disconnect();
    };
  }, []);

  const [forms, setForms] = useState([]);
  const [selectedForm, setSelectedForm] = useState(null);
  const [submissions, setSubmissions] = useState({});
  const [filteredSubmissions, setFilteredSubmissions] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [editData, setEditData] = useState(null);
  const [viewData, setViewData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [selectedActions, setSelectedActions] = useState([]);
  const [showFormBuilder, setShowFormBuilder] = useState(false);
  const [searchByField, setSearchByField] = useState('');
  const [filterByField, setFilterByField] = useState('');
  const [filterValue, setFilterValue] = useState('');
  const [savedTables, setSavedTables] = useState(() => {
    try {
      const data = localStorage.getItem('savedTables');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error parsing saved tables:', error);
      return [];
    }
  });
  const [activeTableIndex, setActiveTableIndex] = useState(null);

  const itemsPerPage = 10;

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('savedTables')) || [];
    setSavedTables(saved);

    apiService.getForms().then(async data => {
      const allForms = data.results || data;
      setForms(allForms);

      const submissionsMap = {};
      const filteredMap = {};

      for (const table of saved) {
        const form = allForms.find(f => f.id === table.formId);
        if (form) {
          const response = await apiService.getFormSubmissions(form.id);
          const list = response.results || response;
          submissionsMap[form.id] = list;
          filteredMap[form.id] = list;
        }
      }

      setSubmissions(submissionsMap);
      setFilteredSubmissions(filteredMap);
    });
  }, []);

  const saveTablesToStorage = (tables) => {
    localStorage.setItem('savedTables', JSON.stringify(tables));
  };

  const loadSubmissions = async (form) => {
    const data = await apiService.getFormSubmissions(form.id);
    const list = data.results || data;
    setSubmissions(prev => ({ ...prev, [form.id]: list }));
    setFilteredSubmissions(prev => ({ ...prev, [form.id]: list }));
    setCurrentPage(1);
  };

  const handleSearch = (formId, e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const data = submissions[formId] || [];
    const filtered = data.filter(sub => {
      const values = sub.submitted_data || {};
      return searchByField
        ? String(values[searchByField] || '').toLowerCase().includes(term)
        : Object.values(values).some(val => String(val).toLowerCase().includes(term));
    });
    setFilteredSubmissions(prev => ({ ...prev, [formId]: filtered }));
    setCurrentPage(1);
  };

  const handleFilter = (formId) => {
    const data = submissions[formId] || [];
    const filtered = data.filter(sub => {
      const value = sub.submitted_data[filterByField];
      return String(value).toLowerCase() === String(filterValue).toLowerCase();
    });
    setFilteredSubmissions(prev => ({ ...prev, [formId]: filtered }));
    setCurrentPage(1);
  };

  const exportCSV = (formId, visibleColumns, formTitle) => {
    const rows = (filteredSubmissions[formId] || []).map(sub =>
      visibleColumns.map(label => JSON.stringify(sub.submitted_data[label] || '')).join(',')
    );
    const csvContent = [visibleColumns.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${formTitle}_submissions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = (formId, visibleColumns, formTitle) => {
    const rows = (filteredSubmissions[formId] || []).map(sub => {
      const row = {};
      visibleColumns.forEach(label => {
        let value = sub.submitted_data[label];
        if (Array.isArray(value)) {
          row[label] = value.join(', ');
        } else if (typeof value === 'object' && value !== null) {
          row[label] = Object.entries(value).map(([k, v]) => `${k}: ${v}`).join(', ');
        } else {
          row[label] = value;
        }
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const fileData = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(fileData, `${formTitle}_submissions.xlsx`);
  };

  const handleEdit = (submission, formId) => {
    if (!submission || !submission.id) {
      console.error('Invalid submission data');
      return;
    }
    setEditData({ 
      ...submission.submitted_data, 
      id: submission.id, 
      formId: formId 
    });
  };

  const handleDelete = async (formId, id) => {
    await apiService.deleteFormSubmission(formId, id);
    loadSubmissions({ id: formId });
  };

  const handleView = (submission) => setViewData(submission.submitted_data);

  const handleUpdate = async () => {
    if (!editData || !editData.formId) {
      console.error('Missing editData or formId');
      return;
    }
    
    const { id, formId, ...updatedData } = editData;
    if (!id) {
      console.error('Missing submission ID');
      return;
    }
    
    try {
      await apiService.updateFormSubmission(formId, id, { submitted_data: updatedData });
      setEditData(null);
      loadSubmissions({ id: formId });
    } catch (error) {
      console.error('Error updating submission:', error);
    }
  };

  const handleCreateTable = async () => {
    await loadSubmissions(selectedForm);
    const newTable = {
      formId: selectedForm.id,
      formTitle: selectedForm.title,
      visibleColumns: selectedColumns,
      selectedActions
    };
    const updated = [...savedTables, newTable];
    setSavedTables(updated);
    saveTablesToStorage(updated);
    setSelectedForm(null);
    setSelectedColumns([]);
    setSelectedActions([]);
    setShowFormBuilder(false);
  };

  const handleEditTable = (index) => {
    const table = savedTables[index];
    const form = forms.find(f => f.id === table.formId);
    if (form) {
      setSelectedForm(form);
      setSelectedColumns(table.visibleColumns);
      setSelectedActions(table.selectedActions);
      setShowFormBuilder(true);
      setActiveTableIndex(index);
    }
  };

  const handleSaveEditedTable = async () => {
    await loadSubmissions(selectedForm);
    const updatedTables = savedTables.map((tbl, i) =>
      i === activeTableIndex
        ? { ...tbl, visibleColumns: selectedColumns, selectedActions }
        : tbl
    );
    setSavedTables(updatedTables);
    saveTablesToStorage(updatedTables);
    setSelectedForm(null);
    setSelectedColumns([]);
    setSelectedActions([]);
    setShowFormBuilder(false);
    setActiveTableIndex(null);
  };

  const handleDeleteTable = (index) => {
    const updated = savedTables.filter((_, i) => i !== index);
    setSavedTables(updated);
    saveTablesToStorage(updated);
  };

  // Icon Components
  const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
  );

  const EditIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );

  const DeleteIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );

  const ViewIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

  const FilterIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
    </svg>
  );

  const DownloadIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  const SaveIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
    </svg>
  );

  const CloseIcon = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  const TableIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0V4a1 1 0 011-1h16a1 1 0 011 1v16a1 1 0 01-1 1H5a1 1 0 01-1-1z" />
    </svg>
  );

  return (
    <div className={`min-h-screen transition-all duration-700 ${isDark ? 'bg-gradient-to-br from-slate-900 via-blue-900/20 to-indigo-900/20 text-gray-100' : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-900'}`}>
      {/* Animated background elements - matching AdminDashboard */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-br from-indigo-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Header */}
      <div className={`relative z-10 backdrop-blur-xl border-b transition-all duration-300 
  ${isDark ? 'bg-gray-900/60 border-gray-800/50' : 'bg-white/60 border-white/20'} 
  shadow-xl shadow-black/5`}>
  <div className="max-w-7xl mx-auto px-8 py-6">
    <div className="flex items-center gap-4">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center 
        ${isDark ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'} 
        shadow-lg shadow-blue-500/25`}>
        <TableIcon />
      </div>
      <div>
        <h1 className={`text-3xl font-black bg-gradient-to-r 
          ${isDark ? 'from-blue-400 via-purple-400 to-pink-400' : 'from-blue-600 via-purple-600 to-pink-600'} 
          bg-clip-text text-transparent drop-shadow-lg`}>
          Dynamic Table Manager
        </h1>
        <p className={`text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'} mt-1 font-medium`}>
          Create, manage and export dynamic data tables
        </p>
      </div>
    </div>
  </div>
</div>


      <div className="relative z-10 max-w-7xl mx-auto px-8 py-8">
        {/* Create Table Button */}
        <div className="mb-8">
          <button
            onClick={() => {
              setShowFormBuilder(true);
              setSelectedForm(null);
              setSelectedColumns([]);
              setSelectedActions([]);
            }}
            className={`group px-3 py-3 rounded-xl font-semibold transition-all duration-500 transform hover:scale-105 flex items-center gap-1 ${
              isDark 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-xl shadow-blue-600/25' 
                : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-xl shadow-blue-500/25'
            } backdrop-blur-sm border border-white/20`}
          >
            <PlusIcon />
            
            <div className={`w-2 h-2 rounded-full ${isDark ? 'bg-blue-400' : 'bg-blue-200'} group-hover:animate-pulse`}></div>
          </button>
        </div>

        {/* Form Builder */}
        <AnimatePresence>
          {showFormBuilder && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="mb-8"
            >
              <div className={`rounded-2xl shadow-2xl overflow-hidden border backdrop-blur-xl ${isDark ? 'bg-gray-900/70 border-gray-800/50' : 'bg-white/70 border-white/20'}`}>
                <div className={`px-8 py-6 border-b ${isDark ? 'border-gray-800/50 bg-gradient-to-r from-blue-900/20 to-purple-900/20' : 'border-white/20 bg-gradient-to-r from-blue-50/50 to-purple-50/50'}`}>
                  <h2 className={`text-2xl font-black bg-gradient-to-r ${isDark ? 'from-blue-400 to-purple-400' : 'from-blue-600 to-purple-600'} bg-clip-text text-transparent`}>
                    {activeTableIndex === null ? 'Create New Table' : 'Edit Table Configuration'}
                  </h2>
                  <div className={`w-16 h-1 ${isDark ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gradient-to-r from-blue-500 to-purple-500'} rounded-full mt-3`}></div>
                </div>
                
                <div className="p-8">
                  {!selectedForm ? (
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`w-8 h-8 rounded-lg ${isDark ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'} flex items-center justify-center shadow-lg`}>
                          <span className="text-white text-sm font-bold">1</span>
                        </div>
                        <label className={`text-xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          Select a Form
                        </label>
                      </div>
                      <select 
                        onChange={(e) => {
                          const form = forms.find(f => f.id === parseInt(e.target.value));
                          if (form) setSelectedForm(form);
                        }} 
                        className={`w-full px-6 py-4 rounded-xl border-2 focus:outline-none focus:ring-4 transition-all duration-500 backdrop-blur-sm ${
                          isDark 
                            ? 'bg-gray-900/50 border-gray-700/50 text-white focus:border-blue-500 focus:ring-blue-500/25' 
                            : 'bg-white/50 border-gray-300/50 text-black focus:border-blue-500 focus:ring-blue-500/25'
                        }`}
                      >
                        <option value="">Select a form to continue...</option>
                        {forms.map(form => (
                          <option key={form.id} value={form.id}>{form.title} - {form.participant}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {/* Column Selection */}
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className={`w-8 h-8 rounded-lg ${isDark ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'} flex items-center justify-center shadow-lg`}>
                            <span className="text-white text-sm font-bold">2</span>
                          </div>
                          <h3 className={`text-xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            Select Columns to Display
                          </h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {selectedForm.fields
                            .filter(field => field && field.label && !field.label.toLowerCase().includes('password'))
                            .map(field => (
                              <label key={field.label} className={`group flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 ${
                                selectedColumns.includes(field.label)
                                  ? isDark 
                                    ? 'bg-blue-950/30 border-blue-600 shadow-lg shadow-blue-600/20' 
                                    : 'bg-blue-50 border-blue-500 shadow-lg shadow-blue-500/20'
                                  : isDark 
                                    ? 'hover:bg-blue-950/20 border-blue-900/30 hover:border-blue-700' 
                                    : 'hover:bg-blue-50/50 border-blue-200/30 hover:border-blue-300'
                              }`}>
                                <input
                                  type="checkbox"
                                  checked={selectedColumns.includes(field.label)}
                                  onChange={(e) => {
                                    setSelectedColumns(prev => e.target.checked
                                      ? [...prev, field.label]
                                      : prev.filter(label => label !== field.label));
                                  }}
                                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-2"
                                />
                                <span className={`font-medium ${isDark ? 'text-white' : 'text-black'} group-hover:text-blue-600 transition-colors`}>
                                  {field.label}
                                </span>
                              </label>
                            ))}
                        </div>
                      </div>

                      {/* Actions Selection */}
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className={`w-8 h-8 rounded-lg ${isDark ? 'bg-blue-600' : 'bg-blue-500'} flex items-center justify-center`}>
                            <span className="text-white text-sm font-bold">3</span>
                          </div>
                          <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                            Select Available Actions
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-4">
                          {[
                            { name: 'View', icon: <ViewIcon /> },
                            { name: 'Edit', icon: <EditIcon /> },
                            { name: 'Delete', icon: <DeleteIcon /> }
                          ].map(action => (
                            <label key={action.name} className={`group flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 ${
                              selectedActions.includes(action.name)
                                ? isDark 
                                  ? 'bg-blue-950/30 border-blue-600 shadow-lg shadow-blue-600/20' 
                                  : 'bg-blue-50 border-blue-500 shadow-lg shadow-blue-500/20'
                                : isDark 
                                  ? 'hover:bg-blue-950/20 border-blue-900/30 hover:border-blue-700' 
                                  : 'hover:bg-blue-50/50 border-blue-200/30 hover:border-blue-300'
                            }`}>
                              <input
                                type="checkbox"
                                checked={selectedActions.includes(action.name)}
                                onChange={(e) => {
                                  setSelectedActions(prev => e.target.checked
                                    ? [...prev, action.name]
                                    : prev.filter(a => a !== action.name));
                                }}
                                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-2"
                              />
                              <div className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-black'} group-hover:text-blue-600 transition-colors`}>
                                {action.icon}
                                <span className="font-medium">{action.name}</span>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-4 pt-6 border-t border-blue-200/30">
                        <button
                          onClick={activeTableIndex === null ? handleCreateTable : handleSaveEditedTable}
                          className="group px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-600/25 flex items-center gap-3"
                        >
                          <SaveIcon />
                          <span>{activeTableIndex === null ? 'Create Table' : 'Save Changes'}</span>
                        </button>
                        <button
                          onClick={() => {
                            setShowFormBuilder(false);
                            setSelectedForm(null);
                            setSelectedColumns([]);
                            setSelectedActions([]);
                            setActiveTableIndex(null);
                          }}
                          className={`group px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-3 ${
                            isDark 
                              ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20' 
                              : 'bg-black/10 hover:bg-black/20 text-black border border-black/20'
                          }`}
                        >
                          <CloseIcon />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tables */}
        <div className="space-y-8">
          {savedTables.map((table, index) => {
            const formId = table.formId;
            const tableData = (filteredSubmissions[formId] || []);
            const currentItems = tableData.slice(
              (currentPage - 1) * itemsPerPage,
              currentPage * itemsPerPage
            );

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={`rounded-2xl shadow-2xl overflow-hidden border ${isDark ? 'bg-black border-blue-900/30' : 'bg-white border-blue-200/30'}`}
              >
                {/* Table Header */}
                <div className={`px-8 py-6 border-b ${isDark ? 'border-blue-900/30 bg-blue-950/20' : 'border-blue-200/30 bg-blue-50/50'}`}>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                        {table.formTitle}
                      </h2>
                      <div className={`flex items-center gap-2 mt-2 text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                        <span>{tableData.length} records</span>
                        <div className="w-1 h-1 bg-current rounded-full"></div>
                        <span>{table.visibleColumns.length} columns</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleEditTable(index)}
                        className={`group px-3 py-1 rounded- font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-2 ${
                          isDark 
                            ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/25' 
                            : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                        }`}
                      >
                        <EditIcon />
                       
                      </button>
                      <button 
                        onClick={() => handleDeleteTable(index)}
                        className="group px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded- font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-red-600/25 flex items-center gap-2"
                      >
                        <DeleteIcon />
                      
                      </button>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                    <select 
                      value={searchByField} 
                      onChange={e => setSearchByField(e.target.value)}
                      className={`px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 transition-all duration-300 ${
                        isDark 
                          ? 'bg-black border-blue-900/50 text-white focus:border-blue-600 focus:ring-blue-600/25' 
                          : 'bg-white border-blue-200/50 text-black focus:border-blue-500 focus:ring-blue-500/25'
                      }`}
                    >
                      <option value="">Search by field...</option>
                      {table.visibleColumns.filter(label => label).map(label => <option key={label} value={label}>{label}</option>)}
                    </select>
                    
                    <input
                      type="text"
                      placeholder="Search records..."
                      value={searchTerm}
                      onChange={(e) => handleSearch(formId, e)}
                      className={`px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-4 transition-all duration-300 ${
                        isDark 
                          ? 'bg-black border-blue-900/50 text-white focus:border-blue-600 focus:ring-blue-600/25 placeholder-blue-400' 
                          : 'bg-white border-blue-200/50 text-black focus:border-blue-500 focus:ring-blue-500/25 placeholder-blue-600'
                      }`}
                    />

                   

                  
                  </div>
                  
                  <div className="flex flex-wrap gap-3">
                    
                    
                    <button 
                      onClick={() => exportToExcel(formId, table.visibleColumns, table.formTitle)} 
                      className="group px-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-600/25 flex items-center gap-2"
                    >
                      <DownloadIcon />
                      <span> Excel</span>
                    </button>
                  </div>
                </div>

                {/* Table Content */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className={`${isDark ? 'bg-blue-950/30' : 'bg-blue-50'}`}>
                        {table.visibleColumns.map((label, idx) => (
                          <th key={label} className={`px-6 py-4 text-left font-semibold ${isDark ? 'text-white' : 'text-black'} border-b ${isDark ? 'border-blue-900/30' : 'border-blue-200/30'} ${idx === 0 ? 'rounded-tl-xl' : ''}`}>
                            <div className="flex items-center gap-2">
                              <span>{label}</span>
                              <div className={`w-2 h-2 rounded-full ${isDark ? 'bg-blue-600' : 'bg-blue-500'}`}></div>
                            </div>
                          </th>
                        ))}
                        <th className={`px-6 py-4 text-left font-semibold ${isDark ? 'text-white' : 'text-black'} border-b ${isDark ? 'border-blue-900/30' : 'border-blue-200/30'} rounded-tr-xl`}>
                          <div className="flex items-center gap-2">
                            <span>Actions</span>
                            <div className={`w-2 h-2 rounded-full ${isDark ? 'bg-blue-600' : 'bg-blue-500'}`}></div>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((sub, i) => (
                        <tr key={i} className={`group transition-all duration-300 ${isDark ? 'hover:bg-blue-950/20' : 'hover:bg-blue-50/50'} border-b ${isDark ? 'border-blue-900/20' : 'border-blue-200/20'}`}>
                          {table.visibleColumns.map(label => {
                            if (!label) return null;
                            const isPassword = label.toLowerCase().includes('password');
                            return !isPassword ? (
                              <td key={label} className={`px-6 py-4 ${isDark ? 'text-blue-100' : 'text-black'}`}>
                                {(() => {
                                  const val = sub.submitted_data[label];
                                  if (typeof val === 'string' && /\.(jpe?g|png|gif|bmp|webp)$/i.test(val)) {
                                    return (
                                      <div className="relative group/img">
                                        <img
                                          src={val.startsWith('http') ? val : `${API_BASE_URL}${val}`}
                                          alt={label}
                                          className="h-16 w-16 rounded-xl object-cover shadow-lg transition-transform duration-300 group-hover/img:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-black/20 rounded-xl opacity-0 group-hover/img:opacity-100 transition-opacity duration-300"></div>
                                      </div>
                                    );
                                  }
                                  if (typeof val === 'string' && /\.(pdf|docx?|xlsx?|txt|csv|zip)$/i.test(val)) {
                                    return (
                                      <a
                                        href={val.startsWith('http') ? val : `${API_BASE_URL}${val}`}
                                        download
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-600/25"
                                      >
                                        <DownloadIcon />
                                        <span>Download</span>
                                      </a>
                                    );
                                  }
                                  if (Array.isArray(val)) return val.join(', ');
                                  if (typeof val === 'object' && val !== null) {
                                    return Object.entries(val).map(([k, v]) => `${k}: ${v}`).join(', ');
                                  }
                                  return val || '—';
                                })()}
                              </td>
                            ) : null;
                          })}
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              {table.selectedActions.includes('View') && (
                                <button 
                                  onClick={() => handleView(sub)} 
                                  className="group/btn px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-600/25 flex items-center gap-2"
                                  title="View Details"
                                >
                                  <ViewIcon />
                                </button>
                              )}
                              {table.selectedActions.includes('Edit') && (
                                <button 
                                  onClick={() => handleEdit(sub, formId)} 
                                  className="group/btn px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-yellow-600/25 flex items-center gap-2"
                                  title="Edit Record"
                                >
                                  <EditIcon />
                                </button>
                              )}
                              {table.selectedActions.includes('Delete') && (
                                <button 
                                  onClick={() => handleDelete(formId, sub.id)} 
                                  className="group/btn px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-red-600/25 flex items-center gap-2"
                                  title="Delete Record"
                                >
                                  <DeleteIcon />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {currentItems.length === 0 && (
                    <div className={`text-center py-12 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${isDark ? 'bg-blue-950/30' : 'bg-blue-50'} flex items-center justify-center`}>
                        <TableIcon />
                      </div>
                      <p className="text-lg font-medium mb-2">No records found</p>
                      <p className="text-sm opacity-70">Try adjusting your search or filter criteria</p>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Empty State */}
        {savedTables.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-center py-16 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}
          >
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full ${isDark ? 'bg-blue-950/30' : 'bg-blue-50'} flex items-center justify-center`}>
              <TableIcon />
            </div>
            <h3 className="text-2xl font-bold mb-4">No tables created yet</h3>
            <p className="text-lg opacity-70 mb-8">Create your first dynamic table to get started</p>
            <button
              onClick={() => {
                setShowFormBuilder(true);
                setSelectedForm(null);
                setSelectedColumns([]);
                setSelectedActions([]);
              }}
              className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-3 mx-auto ${
                isDark 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-600/25' 
                  : 'bg-blue-500 hover:bg-blue-600 text-white shadow-xl shadow-blue-500/25'
              }`}
            >
              <PlusIcon />
              <span>Create Your First Table</span>
            </button>
          </motion.div>
        )}

        {/* Edit Modal */}
        <AnimatePresence>
          {editData && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border ${isDark ? 'bg-black border-blue-900/30' : 'bg-white border-blue-200/30'}`}
                initial={{ y: 50, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 50, opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`px-8 py-6 border-b ${isDark ? 'border-blue-900/30 bg-blue-950/20' : 'border-blue-200/30 bg-blue-50/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${isDark ? 'bg-blue-600' : 'bg-blue-500'} flex items-center justify-center`}>
                      <EditIcon />
                    </div>
                    <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                      Edit Submission
                    </h3>
                  </div>
                </div>
                
                <div className="p-8 space-y-6">
                  {Object.entries(editData)
                    .filter(([k]) => k !== 'id' && k !== 'formId' && !k.toLowerCase().includes('password'))
                    .map(([label, value]) => (
                      <div key={label} className="space-y-3">
                        <label className={`block text-lg font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
                          {label}
                        </label>
                        <input
                          className={`w-full px-6 py-4 rounded-xl border-2 focus:outline-none focus:ring-4 transition-all duration-300 ${
                            isDark 
                              ? 'bg-black border-blue-900/50 text-white focus:border-blue-600 focus:ring-blue-600/25' 
                              : 'bg-white border-blue-200/50 text-black focus:border-blue-500 focus:ring-blue-500/25'
                          }`}
                          value={Array.isArray(value)
                            ? value.join(', ')
                            : typeof value === 'object' && value !== null
                              ? Object.entries(value).map(([k, v]) => `${k}: ${v}`).join(', ')
                              : value || ''}
                          onChange={(e) => setEditData(prev => ({ ...prev, [label]: e.target.value }))}
                        />
                      </div>
                    ))}
                </div>
                
                <div className={`px-8 py-6 border-t ${isDark ? 'border-blue-900/30 bg-blue-950/20' : 'border-blue-200/30 bg-blue-50/50'}`}>
                  <div className="flex gap-4">
                    <button 
                      onClick={handleUpdate} 
                      className="group px-8 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-600/25 flex items-center gap-3"
                    >
                      <SaveIcon />
                      <span>Save Changes</span>
                    </button>
                    <button 
                      onClick={() => setEditData(null)} 
                      className={`group px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-3 ${
                        isDark 
                          ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20' 
                          : 'bg-black/10 hover:bg-black/20 text-black border border-black/20'
                      }`}
                    >
                      <CloseIcon />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Modal */}
        <AnimatePresence>
          {viewData && (
            <motion.div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border ${isDark ? 'bg-black border-blue-900/30' : 'bg-white border-blue-200/30'}`}
                initial={{ y: 50, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 50, opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`px-8 py-6 border-b ${isDark ? 'border-blue-900/30 bg-blue-950/20' : 'border-blue-200/30 bg-blue-50/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${isDark ? 'bg-blue-600' : 'bg-blue-500'} flex items-center justify-center`}>
                      <ViewIcon />
                    </div>
                    <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
                      Submission Details
                    </h3>
                  </div>
                </div>
                
                <div className="p-8 space-y-6">
                  {Object.entries(viewData).map(([key, value]) => (
                    <div key={key} className={`p-6 rounded-xl border ${isDark ? 'bg-blue-950/20 border-blue-900/30' : 'bg-blue-50/50 border-blue-200/30'}`}>
                      <div className={`text-lg font-semibold mb-3 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                        {key}
                      </div>
                      <div className={`${isDark ? 'text-white' : 'text-black'}`}>
                        {(() => {
                          if (typeof value === 'string' && /\.(jpe?g|png|gif|bmp|webp)$/i.test(value)) {
                            return (
                              <div className="relative group/img">
                                <img
                                  src={value.startsWith('http') ? value :`${API_BASE_URL}${val}`}
                                  alt={key}
                                  className="h-40 w-40 object-cover rounded-xl shadow-lg transition-transform duration-300 group-hover/img:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/20 rounded-xl opacity-0 group-hover/img:opacity-100 transition-opacity duration-300"></div>
                              </div>
                            );
                          }
                          if (typeof value === 'string' && /\.(pdf|docx?|xlsx?|txt|csv|zip)$/i.test(value)) {
                            return (
                              <a
                                href={value.startsWith('http') ? value : `${API_BASE_URL}${val}`}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-3 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-600/25"
                              >
                                <DownloadIcon />
                                <span>Download File</span>
                              </a>
                            );
                          }
                          if (Array.isArray(value)) return value.join(', ');
                          if (typeof value === 'object' && value !== null) {
                            return Object.entries(value).map(([k, v]) => `${k}: ${v}`).join(', ');
                          }
                          return value || '—';
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className={`px-8 py-6 border-t ${isDark ? 'border-blue-900/30 bg-blue-950/20' : 'border-blue-200/30 bg-blue-50/50'}`}>
                  <button 
                    onClick={() => setViewData(null)} 
                    className={`group px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center gap-3 ${
                      isDark 
                        ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20' 
                        : 'bg-black/10 hover:bg-black/20 text-black border border-black/20'
                    }`}
                  >
                    <CloseIcon />
                    <span>Close</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Custom styles for animations - matching AdminDashboard */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.8s ease-out;
        }
        
        /* Smooth scrollbar styling */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.3);
          border-radius: 10px;
          backdrop-filter: blur(10px);
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.5);
        }
        
        /* Enhanced glass effect */
        .glass-effect {
          backdrop-filter: blur(20px) saturate(180%);
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .dark .glass-effect {
          background: rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
};

export default LocationConfig;