import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { createUser, updateUser } from '../redux/userConfigSlice';
import apiService from '../services/apiService';
import { motion } from 'framer-motion';

const UserModal = ({ onClose, isEdit = false, editingUser = null }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({});
  const [designations, setDesignations] = useState([]);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [roles, setRoles] = useState([]);

  const getPasswordHints = (password) => ({
    minLength: password.length >= 6,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    digit: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  });

  useEffect(() => {
    if (isEdit && editingUser) {
      setFormData({
        ...editingUser,
        role_id: editingUser.role_id || null
      });
    }
    fetchDesignations();
    fetchRoles();  
  }, [isEdit, editingUser]);

  const fetchDesignations = async () => {
    const data = await apiService.request('/admin/designation-choices/');
    setDesignations(data);
  };

  const fetchRoles = async () => {
    const data = await apiService.request('/admin/roles/');
    setRoles(data);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
  
    // Handle role_id conversion
    if (name === 'role') {
      setFormData(prev => ({ ...prev, role_id: value ? parseInt(value) : null }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    setTouched(prev => ({ ...prev, [name]: true }));

    // Basic validations
    let newErrors = { ...errors };

    if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      newErrors.email = emailRegex.test(value) ? '' : 'Invalid email address';
    }

    if (name === 'password') {
      newErrors.password = value.length >= 6 ? '' : 'Password must be at least 6 characters';
    }

    if (name === 'confirm_password') {
      newErrors.confirm_password =
        value === formData.password ? '' : 'Passwords do not match';
    }

    setErrors(newErrors);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Prepare data with role_id
    const submitData = {
      ...formData,
      role_id: formData.role_id || null
    };
    
    if (isEdit) {
      dispatch(updateUser({ id: editingUser.id, userData: submitData })).then(() => onClose());
    } else {
      dispatch(createUser(submitData)).then(() => onClose());
    }
  };

  const formFields = [
    { name: 'username', type: 'text', required: true },
    { name: 'first_name', type: 'text', required: false },
    { name: 'last_name', type: 'text', required: false },
    { name: 'date_of_birth', type: 'date', required: false },
    { name: 'mobile', type: 'text', required: false },
    { name: 'email', type: 'email', required: true },
    { name: 'address', type: 'text', required: false },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[999] flex items-center justify-center p-6 backdrop-blur-sm"
      style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(59, 130, 246, 0.1) 50%, rgba(0, 0, 0, 0.5) 100%)'
      }}
      onClick={onClose}
    >
      
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 50 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl mx-auto max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Enhanced Glassmorphism Container with Dark Mode Support */}
        <div className="absolute inset-0 backdrop-blur-2xl bg-gradient-to-br from-white/95 via-white/90 to-white/85 dark:from-gray-900/95 dark:via-gray-900/90 dark:to-gray-900/85 border border-white/40 dark:border-gray-700/50 shadow-2xl rounded-2xl">
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-indigo-50/20 dark:from-blue-900/20 dark:via-transparent dark:to-indigo-900/10 rounded-2xl"></div>
          {/* Enhanced inner glow */}
          <div className="absolute inset-0 shadow-inner rounded-2xl" style={{
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), inset 0 0 20px rgba(255,255,255,0.3)'
          }}></div>
        </div>
        
        {/* Content Container */}
        <div className="relative h-[90vh] flex flex-col rounded-2xl overflow-hidden">
          {/* Enhanced Header */}
          <div className="flex-shrink-0 p-8 pb-6 border-b border-gray-200/60 dark:border-gray-700/60 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <motion.h2 
                className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent tracking-wide"
              >
                {isEdit ? 'Edit User' : 'Create New User'}
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-gray-600 dark:text-gray-300 mt-2 text-lg"
              >
                {isEdit ? 'Update user information' : 'Fill in the details to create a new user'}
              </motion.p>
              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500 dark:from-blue-400 dark:to-indigo-400 rounded-full mt-4 mx-auto w-32"
              />
            </motion.div>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto p-8 pt-6 scrollbar-thin scrollbar-thumb-blue-300 dark:scrollbar-thumb-blue-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800 hover:scrollbar-thumb-blue-400 dark:hover:scrollbar-thumb-blue-500">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Form Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {formFields.map((field, index) => (
                  <motion.div
                    key={field.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index, duration: 0.4 }}
                    className={`group ${field.name === 'address' ? 'md:col-span-2' : ''}`}
                  >
                    <label className="block text-base font-semibold text-gray-700 dark:text-gray-200 mb-3 capitalize">
                      {field.name.replace('_', ' ')}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    <div className="relative">
                      <input
                        type={field.type}
                        name={field.name}
                        value={formData[field.name] || ''}
                        placeholder={`Enter ${field.name.replace('_', ' ')}`}
                        onChange={handleChange}
                        className={`w-full px-5 py-4 text-base border-2 rounded-xl transition-all duration-300 focus:outline-none ${
                          errors[field.name] && touched[field.name]
                            ? 'border-red-400 bg-red-50 dark:bg-red-900/20 shadow-lg shadow-red-100 dark:shadow-red-900/20 focus:ring-4 focus:ring-red-100 dark:focus:ring-red-900/30'
                            : touched[field.name] && !errors[field.name]
                            ? 'border-green-400 bg-green-50 dark:bg-green-900/20 shadow-lg shadow-green-100 dark:shadow-green-900/20 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30'
                            : 'border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-800/70 hover:border-blue-400 dark:hover:border-blue-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/30'
                        } text-gray-700 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 hover:bg-white/90 dark:hover:bg-gray-800/90 focus:bg-white dark:focus:bg-gray-800 backdrop-blur-sm`}
                      />
                      {touched[field.name] && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2"
                        >
                          {errors[field.name] ? (
                            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </div>
                          ) : (
                            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                    {errors[field.name] && touched[field.name] && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-500 text-sm mt-2 font-medium"
                      >
                        {errors[field.name]}
                      </motion.p>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Enhanced Designation Dropdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.4 }}
                className="group"
              >
                <label className="block text-base font-semibold text-gray-700 dark:text-gray-200 mb-3">
                  Designation
                </label>
                <div className="relative">
                  <select
                    name="designation"
                    value={formData.designation || ''}
                    onChange={handleChange}
                    className="w-full px-5 py-4 text-base border-2 border-gray-300 dark:border-gray-600 rounded-xl 
                             bg-white/70 dark:bg-gray-800/70 text-gray-700 dark:text-gray-100 backdrop-blur-sm
                             focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:bg-white dark:focus:bg-gray-800
                             transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white/90 dark:hover:bg-gray-800/90 appearance-none"
                  >
                    <option value="" className="text-gray-500 dark:text-gray-400">Select Designation</option>
                    {designations.map(d => (
                      <option key={d.value} value={d.value} className="text-gray-700 dark:text-gray-100">
                        {d.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </motion.div>

              {/* Role Dropdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85, duration: 0.4 }}
                className="group"
              >
                <label className="block text-base font-semibold text-gray-700 dark:text-gray-200 mb-3">
                  Role
                </label>
                <div className="relative">
                  <select
                    name="role"
                    value={formData.role_id || ''}
                    onChange={handleChange}
                    className="w-full px-5 py-4 text-base border-2 border-gray-300 dark:border-gray-600 rounded-xl 
                               bg-white/70 dark:bg-gray-800/70 text-gray-700 dark:text-gray-100 backdrop-blur-sm
                               focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/30 focus:bg-white dark:focus:bg-gray-800
                               transition-all duration-300 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white/90 dark:hover:bg-gray-800/90 appearance-none"
                  >
                    <option value="" className="text-gray-500 dark:text-gray-400">Select Role</option>
                    {roles.map(r => (
                      <option key={r.id} value={r.id} className="text-gray-700 dark:text-gray-100">
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </motion.div>

              {/* Enhanced Password Fields for New Users */}
              {!isEdit && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9, duration: 0.4 }}
                    className="group md:col-span-2"
                  >
                    <label className="block text-base font-semibold text-gray-700 dark:text-gray-200 mb-3">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        name="password"
                        placeholder="Enter password"
                        onChange={handleChange}
                        className={`w-full px-5 py-4 text-base border-2 rounded-xl transition-all duration-300 focus:outline-none ${
                          errors.password && touched.password
                            ? 'border-red-400 bg-red-50 dark:bg-red-900/20 shadow-lg shadow-red-100 dark:shadow-red-900/20 focus:ring-4 focus:ring-red-100 dark:focus:ring-red-900/30'
                            : touched.password && !errors.password
                            ? 'border-green-400 bg-green-50 dark:bg-green-900/20 shadow-lg shadow-green-100 dark:shadow-green-900/20 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30'
                            : 'border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-800/70 hover:border-blue-400 dark:hover:border-blue-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/30'
                        } text-gray-700 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 hover:bg-white/90 dark:hover:bg-gray-800/90 focus:bg-white dark:focus:bg-gray-800 backdrop-blur-sm`}
                      />
                      {touched.password && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2"
                        >
                          {errors.password ? (
                            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </div>
                          ) : (
                            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                    
                    {/* Enhanced Password Hints */}
                    {formData.password && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.4 }}
                        className="mt-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-200/50 dark:border-blue-700/50"
                      >
                        <p className="text-sm text-gray-700 dark:text-gray-200 mb-3 font-semibold">Password Requirements:</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {Object.entries(getPasswordHints(formData.password)).map(([key, valid]) => (
                            <motion.div 
                              key={key} 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className={`flex items-center gap-3 p-2 rounded-lg transition-all duration-300 ${
                                valid 
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                              }`}
                            >
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                valid ? 'bg-green-500' : 'bg-red-500'
                              }`}>
                                {valid ? (
                                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                ) : (
                                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                )}
                              </div>
                              <span className="text-sm font-medium">
                                {key === 'minLength' && 'At least 6 characters'}
                                {key === 'upper' && 'One uppercase letter'}
                                {key === 'lower' && 'One lowercase letter'}
                                {key === 'digit' && 'One number'}
                                {key === 'special' && 'One special character'}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0, duration: 0.4 }}
                    className="group md:col-span-2"
                  >
                    <label className="block text-base font-semibold text-gray-700 dark:text-gray-200 mb-3">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        name="confirm_password"
                        placeholder="Confirm your password"
                        onChange={handleChange}
                        className={`w-full px-5 py-4 text-base border-2 rounded-xl transition-all duration-300 focus:outline-none ${
                          errors.confirm_password && touched.confirm_password
                            ? 'border-red-400 bg-red-50 dark:bg-red-900/20 shadow-lg shadow-red-100 dark:shadow-red-900/20 focus:ring-4 focus:ring-red-100 dark:focus:ring-red-900/30'
                            : touched.confirm_password && !errors.confirm_password
                            ? 'border-green-400 bg-green-50 dark:bg-green-900/20 shadow-lg shadow-green-100 dark:shadow-green-900/20 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/30'
                            : 'border-gray-300 dark:border-gray-600 bg-white/70 dark:bg-gray-800/70 hover:border-blue-400 dark:hover:border-blue-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/30'
                        } text-gray-700 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 hover:bg-white/90 dark:hover:bg-gray-800/90 focus:bg-white dark:focus:bg-gray-800 backdrop-blur-sm`}
                      />
                      {touched.confirm_password && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2"
                        >
                          {errors.confirm_password ? (
                            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </div>
                          ) : (
                            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </form>
          </div>

          {/* Enhanced Footer with Action Buttons */}
          <div className="flex-shrink-0 p-8 pt-6 border-t border-gray-200/60 dark:border-gray-700/60 bg-gradient-to-r from-gray-50/50 to-blue-50/30 dark:from-gray-900/50 dark:to-blue-900/20">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <motion.button 
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 px-8 py-4 text-base font-semibold rounded-xl
                         border-2 border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-800/80 
                         text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500
                         transition-all duration-300 transform hover:shadow-lg
                         focus:outline-none focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-700
                         flex items-center justify-center gap-2 backdrop-blur-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </motion.button>
              
              <motion.button 
                type="button"
                onClick={handleSubmit}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 px-8 py-4 text-base font-semibold rounded-xl
                         bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700
                         text-white shadow-lg hover:shadow-xl transform
                         transition-all duration-300 
                         focus:outline-none focus:ring-4 focus:ring-blue-200 dark:focus:ring-blue-800
                         flex items-center justify-center gap-2 backdrop-blur-sm border-2 border-blue-500/50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {isEdit ? 'Update User' : 'Create User'}
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Enhanced Close Button */}
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 500 }}
          onClick={onClose}
          className="absolute -top-2 -right-2 w-10 h-10 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700
                   text-white rounded-full shadow-lg hover:shadow-xl
                   transition-all duration-300 flex items-center justify-center
                   focus:outline-none focus:ring-4 focus:ring-red-200 dark:focus:ring-red-900/30 z-10"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </motion.button>
      </motion.div>

      {/* Custom Dark Mode Styles */}
      <style>{`
        /* Enhanced scrollbar for dark mode */
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.1);
        }
        
        .dark .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
        }
        
        .scrollbar-thumb-blue-300::-webkit-scrollbar-thumb {
          background: rgba(147, 197, 253, 0.8);
          border-radius: 10px;
        }
        
        .dark .scrollbar-thumb-blue-600::-webkit-scrollbar-thumb {
          background: rgba(37, 99, 235, 0.8);
          border-radius: 10px;
        }
        
        .scrollbar-track-gray-100::-webkit-scrollbar-track {
          background: rgba(243, 244, 246, 0.5);
        }
        
        .dark .scrollbar-track-gray-800::-webkit-scrollbar-track {
          background: rgba(31, 41, 55, 0.5);
        }
        
        .hover\:scrollbar-thumb-blue-400:hover::-webkit-scrollbar-thumb {
          background: rgba(96, 165, 250, 0.9);
        }
        
        .dark .hover\:scrollbar-thumb-blue-500:hover::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.9);
        }
        
        /* Enhanced glassmorphism effect for dark mode */
        .dark .backdrop-blur-2xl {
          backdrop-filter: blur(40px) saturate(180%);
        }
        
        /* Custom focus rings for dark mode */
        .dark input:focus,
        .dark select:focus {
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3);
        }
        
        /* Enhanced hover effects for dark mode */
        .dark .group:hover .transition-all {
          transform: translateY(-1px);
        }
        
        /* Smooth transitions for all elements */
        * {
          transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
          transition-timing-function: ease-in-out;
          transition-duration: 300ms;
        }
      `}</style>
    </motion.div>
  );
};

export default UserModal;