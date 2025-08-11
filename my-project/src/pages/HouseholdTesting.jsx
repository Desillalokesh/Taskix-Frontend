import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sun, 
  Moon, 
  Users, 
  FileText, 
  Plus, 
  X, 
  Check, 
  ChevronDown, 
  Search, 
  Filter,
  TrendingUp,
  User,
  Calendar,
  BarChart3,
  Zap,
  Target,
  CheckCircle2,
  XCircle,
  RefreshCw,
  UserCheck,
  FormInput
} from 'lucide-react';
import apiService from '../services/apiService';

const FormAssignmentPage = () => {
  const [users, setUsers] = useState([]);
  const [forms, setForms] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedForms, setSelectedForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  
  // Dropdown states
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [formDropdownOpen, setFormDropdownOpen] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [formSearchTerm, setFormSearchTerm] = useState('');
  
  // Stats state
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalForms: 0,
    totalAssignments: 0,
    activeUsers: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching users and forms...');
      
      const data = await apiService.getFormAssignmentPageData();
      
      console.log('Form assignment data:', data);
      console.log('Users from API:', data.users);
      console.log('Forms from API:', data.forms);
      
      setUsers(data.users || []);
      setForms(data.forms || []);
      
      // Calculate stats
      setStats({
        totalUsers: data.users?.length || 0,
        totalForms: data.forms?.length || 0,
        totalAssignments: data.users?.reduce((acc, user) => acc + (user.assigned_forms_count || 0), 0) || 0,
        activeUsers: data.users?.filter(user => user.is_active !== false).length || 0
      });
      
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Error loading data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUserToggle = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleFormToggle = (formId) => {
    setSelectedForms(prev => 
      prev.includes(formId) 
        ? prev.filter(id => id !== formId)
        : [...prev, formId]
    );
  };

  const handleAssign = async () => {
    if (selectedUsers.length === 0 || selectedForms.length === 0) {
      setError('Please select at least one user and one form');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      
      // Assign forms to each selected user
      for (const userId of selectedUsers) {
        console.log('Assigning forms:', {
          userId: parseInt(userId),
          formIds: selectedForms
        });
        
        await apiService.assignFormsToUser(parseInt(userId), selectedForms);
      }
      
      setSuccess(`Successfully assigned ${selectedForms.length} forms to ${selectedUsers.length} users!`);
      setSelectedUsers([]);
      setSelectedForms([]);
      
      await loadData();
    } catch (error) {
      console.error('Error assigning forms:', error);
      setError('Error assigning forms: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearSelection = () => {
    setSelectedUsers([]);
    setSelectedForms([]);
    setError('');
    setSuccess('');
  };

  const filteredUsers = users.filter(user => {
    const searchStr = userSearchTerm.toLowerCase();
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.toLowerCase();
    const username = (user.username || '').toLowerCase();
    const designation = (user.designation || '').toLowerCase();
    return fullName.includes(searchStr) || username.includes(searchStr) || designation.includes(searchStr);
  });

  const filteredForms = forms.filter(form => {
    const searchStr = formSearchTerm.toLowerCase();
    const title = (form.title || '').toLowerCase();
    const description = (form.description || '').toLowerCase();
    return title.includes(searchStr) || description.includes(searchStr);
  });

  if (loading) {
    return (
      <div className={`${darkMode ? 'dark' : ''} min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800`}>
        <div className="min-h-screen flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`${darkMode ? 'dark' : ''} min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 transition-all duration-300`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg">
                <UserCheck className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                  Form Assignment Center
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">
                  Assign forms to users efficiently
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={loadData}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                Refresh Data
              </motion.button>
            </div>
          </motion.div>

          {/* Status Messages */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
              >
                <div className="flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                  <p className="text-red-700 dark:text-red-400 font-medium">{error}</p>
                </div>
              </motion.div>
            )}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                  <p className="text-green-700 dark:text-green-400 font-medium">{success}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { icon: Users, label: 'Total Users', value: stats.totalUsers, color: 'blue' },
              { icon: FileText, label: 'Total Forms', value: stats.totalForms, color: 'purple' },
              { icon: Target, label: 'Total Assignments', value: stats.totalAssignments, color: 'green' },
              { icon: Zap, label: 'Active Users', value: stats.activeUsers, color: 'orange' }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{stat.value}</p>
                  </div>
                  <div className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-xl`}>
                    <stat.icon className={`h-6 w-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Assignment Interface */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <FormInput className="h-5 w-5 text-blue-600" />
              Assignment Configuration
            </h2>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* User Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Select Users ({filteredUsers.length} available)
                </label>
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
                  >
                    <span className="text-slate-900 dark:text-white">
                      {selectedUsers.length === 0 
                        ? 'Choose users...' 
                        : `${selectedUsers.length} user${selectedUsers.length === 1 ? '' : 's'} selected`
                      }
                    </span>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <AnimatePresence>
                    {userDropdownOpen && (
                    <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute z-10 w-full mt-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl shadow-lg max-h-48 overflow-hidden"
                            >
                        <div className="p-3 border-b border-slate-200 dark:border-slate-600">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Search users..."
                              value={userSearchTerm}
                              onChange={(e) => setUserSearchTerm(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-600 border border-slate-200 dark:border-slate-500 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>
                                    <div className="max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">                          {filteredUsers.map(user => (
                            <div
                              key={user.id}
                              onClick={() => handleUserToggle(user.id)}
                              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer transition-colors duration-150"
                            >
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                selectedUsers.includes(user.id)
                                  ? 'bg-blue-600 border-blue-600'
                                  : 'border-slate-300 dark:border-slate-500'
                              }`}>
                                {selectedUsers.includes(user.id) && (
                                  <Check className="h-3 w-3 text-white" />
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-slate-900 dark:text-white">
                                  {user.first_name && user.last_name 
                                    ? `${user.first_name} ${user.last_name}`
                                    : user.username || `User ${user.id}`
                                  }
                                </div>
                                <div className="text-sm text-slate-500 dark:text-slate-400">
                                  @{user.username}
                                  {user.designation && ` • ${user.designation}`}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* Selected Users Preview */}
                {selectedUsers.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedUsers.map(userId => {
                      const user = users.find(u => u.id === userId);
                      return (
                        <motion.span
                          key={userId}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm"
                        >
                          {user?.first_name && user?.last_name 
                            ? `${user.first_name} ${user.last_name}`
                            : user?.username || `User ${userId}`
                          }
                          <button
                            onClick={() => handleUserToggle(userId)}
                            className="ml-1 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </motion.span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Form Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                  Select Forms ({filteredForms.length} available)
                </label>
                <div className="relative">
                  <button
                    onClick={() => setFormDropdownOpen(!formDropdownOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-150"
                  >
                    <span className="text-slate-900 dark:text-white">
                      {selectedForms.length === 0 
                        ? 'Choose forms...' 
                        : `${selectedForms.length} form${selectedForms.length === 1 ? '' : 's'} selected`
                      }
                    </span>
                    <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${formDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <AnimatePresence>
                    {formDropdownOpen && (
                      <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute z-10 w-full mt-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl shadow-lg max-h-48 overflow-hidden"
                        >
                        <div className="p-3 border-b border-slate-200 dark:border-slate-600">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Search forms..."
                              value={formSearchTerm}
                              onChange={(e) => setFormSearchTerm(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-600 border border-slate-200 dark:border-slate-500 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredForms.map(form => (
                            <div
                              key={form.id}
                              onClick={() => handleFormToggle(form.id)}
                              className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-600 cursor-pointer transition-colors duration-150"
                            >
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                selectedForms.includes(form.id)
                                  ? 'bg-purple-600 border-purple-600'
                                  : 'border-slate-300 dark:border-slate-500'
                              }`}>
                                {selectedForms.includes(form.id) && (
                                  <Check className="h-3 w-3 text-white" />
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-slate-900 dark:text-white">
                                  {form.title}
                                </div>
                                {form.description && (
                                  <div className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                                    {form.description}
                                  </div>
                                )}
                                <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                  ID: {form.id} • {form.is_active ? 'Active' : 'Inactive'}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* Selected Forms Preview */}
                {selectedForms.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedForms.map(formId => {
                      const form = forms.find(f => f.id === formId);
                      return (
                        <motion.span
                          key={formId}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm"
                        >
                          {form?.title || `Form ${formId}`}
                          <button
                            onClick={() => handleFormToggle(formId)}
                            className="ml-1 hover:bg-purple-200 dark:hover:bg-purple-800 rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </motion.span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Assignment Summary */}
    </div> {/* End of grid */}

          {/* Assignment Summary and Actions - Now Below */}
          <div className="mt-8 space-y-6">
            {/* Assignment Summary */}
            {selectedUsers.length > 0 && selectedForms.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800"
              >
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">Assignment Summary</h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Ready to assign <strong>{selectedForms.length}</strong> form{selectedForms.length === 1 ? '' : 's'} to <strong>{selectedUsers.length}</strong> user{selectedUsers.length === 1 ? '' : 's'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                  Total assignments to be created: {selectedUsers.length * selectedForms.length}
                </p>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAssign}
                disabled={selectedUsers.length === 0 || selectedForms.length === 0 || submitting}
                className="flex-1 min-w-[200px] bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                    />
                    Assigning...
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5" />
                    Assign Forms
                  </>
                )}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClearSelection}
                className="px-6 py-3 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-150 flex items-center gap-2"
              >
                <X className="h-5 w-5" />
                Clear Selection
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Current Assignments */}
        {selectedUsers.length === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-green-600" />
                Current Assignments
              </h2>
            </div>
            <div className="p-6">
              <UserAssignments userId={selectedUsers[0]} darkMode={darkMode} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// Enhanced UserAssignments component
const UserAssignments = ({ userId, darkMode }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userId) {
      loadAssignments();
    }
  }, [userId]);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Loading assignments for user:', userId);
      const data = await apiService.getUserAssignedForms(userId);
      console.log('User assignments data:', data);
      
      setAssignments(data.assigned_forms || []);
    } catch (error) {
      console.error('Error loading assignments:', error);
      setError('Error loading assignments: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
        <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={loadAssignments}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all duration-200"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </motion.button>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-8">
        <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
        <p className="text-slate-500 dark:text-slate-400">No forms assigned to this user</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {assignments.map((form, index) => (
        <motion.div
          key={form.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-600 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-medium text-slate-900 dark:text-white">{form.title}</h3>
              {form.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  {form.description}
                </p>
              )}
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
                <span>ID: {form.id}</span>
                <span className={`px-2 py-1 rounded-full ${
                  form.is_active 
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                }`}>
                  {form.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold text-slate-900 dark:text-white">
              {form.submission_count || 0}
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              submissions
            </div>
            {form.assigned_at && (
              <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Assigned: {new Date(form.assigned_at).toLocaleDateString()}
              </div>
            )}
          </div>
        </motion.div>
      ))}
      
      {/* Assignment Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Total Forms</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {assignments.length}
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Total Submissions</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {assignments.reduce((acc, form) => acc + (form.submission_count || 0), 0)}
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Active Forms</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {assignments.filter(form => form.is_active).length}
          </div>
        </div>
      </div>
    </div>
   );
  };

export default FormAssignmentPage;