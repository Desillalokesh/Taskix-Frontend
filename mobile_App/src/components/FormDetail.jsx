// components/FormDetail.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiService from '../apiService';

const FormDetail = () => {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchFormDetail();
  }, [formId]);

  const fetchFormDetail = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getUserFormDetail(formId);
      setForm(response);
      
      // Initialize form data with default values
      const initialData = {};
      response.fields.forEach(field => {
        if (field.field_type === 'checkbox') {
          initialData[field.label] = false;
        } else if (field.field_type === 'multicheckbox') {
          initialData[field.label] = [];
        } else {
          initialData[field.label] = '';
        }
      });
      setFormData(initialData);
    } catch (error) {
      setError('Failed to load form details');
      console.error('Form detail error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (fieldLabel, value, fieldType) => {
    if (fieldType === 'multicheckbox') {
      setFormData(prev => {
        const currentValues = prev[fieldLabel] || [];
        if (currentValues.includes(value)) {
          return {
            ...prev,
            [fieldLabel]: currentValues.filter(v => v !== value)
          };
        } else {
          return {
            ...prev,
            [fieldLabel]: [...currentValues, value]
          };
        }
      });
    } else {
      setFormData(prev => ({
        ...prev,
        [fieldLabel]: value
      }));
    }
  };

  const handleFileUpload = async (fieldLabel, file) => {
    try {
      const response = await apiService.uploadFile(file);
      setFormData(prev => ({
        ...prev,
        [fieldLabel]: response.file_url
      }));
    } catch (error) {
      setError('File upload failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await apiService.submitForm(formId, { submitted_data: formData });
      setSuccess('Form submitted successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      setError(error.message || 'Failed to submit form');
    } finally {
      setIsSubmitting(false);
    }
  };

const renderField = (field) => {
  const { label, field_type, placeholder, options, is_required } = field;

  // Debug logging - remove this after fixing
  console.log('Field:', field);
  console.log('Options:', options, 'Type:', typeof options);

  const baseClasses = "w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 shadow-sm hover:border-gray-300";

  // Helper function to safely parse options
  const getOptionsArray = (options) => {
    console.log('getOptionsArray input:', options, typeof options);
    
    // Handle different possible formats
    if (!options) {
      console.log('No options provided');
      return [];
    }
    
    // If it's already an array
    if (Array.isArray(options)) {
      console.log('Options is array:', options);
      return options.filter(option => option && option.toString().trim().length > 0);
    }
    
    // If it's a string
    if (typeof options === 'string') {
      console.log('Options is string, splitting:', options);
      const result = options.split(',').filter(option => option.trim().length > 0);
      console.log('Split result:', result);
      return result;
    }
    
    // If it's an object, try to extract values
    if (typeof options === 'object') {
      console.log('Options is object:', options);
      // Handle case where options might be stored differently
      if (options.choices || options.values) {
        return getOptionsArray(options.choices || options.values);
      }
      return Object.values(options).filter(option => option && option.toString().trim().length > 0);
    }
    
    console.log('Unknown options format, returning empty array');
    return [];
  };

  switch (field_type) {
    case 'text':
    case 'email':
    case 'tel':
      return (
        <input
          type={field_type}
          placeholder={placeholder}
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={baseClasses}
        />
      );

    case 'number':
      return (
        <input
          type="number"
          placeholder={placeholder}
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={baseClasses}
        />
      );

    case 'textarea':
      return (
        <textarea
          placeholder={placeholder}
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          rows={4}
          className={`${baseClasses} resize-vertical min-h-[120px]`}
        />
      );

    case 'select':
      const selectOptions = getOptionsArray(options);
      console.log('Select options:', selectOptions);
      
      if (selectOptions.length === 0) {
        return (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
            ⚠️ No options available for this select field. Check your form configuration.
          </div>
        );
      }
      
      return (
        <select
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={`${baseClasses} cursor-pointer`}
        >
          <option value="">Select an option</option>
          {selectOptions.map((option, index) => (
            <option key={index} value={option.trim()}>
              {option.trim()}
            </option>
          ))}
        </select>
      );

    case 'radio':
      const radioOptions = getOptionsArray(options);
      console.log('Radio options:', radioOptions);
      
      if (radioOptions.length === 0) {
        return (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
            ⚠️ No options available for this radio field. Check your form configuration.
          </div>
        );
      }
      
      return (
        <div className="space-y-3">
          {radioOptions.map((option, index) => (
            <motion.label 
              key={index} 
              className="flex items-center p-3 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <input
                type="radio"
                name={label}
                value={option.trim()}
                checked={formData[label] === option.trim()}
                onChange={(e) => handleInputChange(label, e.target.value, field_type)}
                required={is_required}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-2 border-gray-300"
              />
              <span className="ml-3 text-gray-800 font-medium">{option.trim()}</span>
            </motion.label>
          ))}
        </div>
      );

    case 'checkbox':
      return (
        <motion.label 
          className="flex items-center p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all duration-200"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <input
            type="checkbox"
            checked={formData[label] || false}
            onChange={(e) => handleInputChange(label, e.target.checked, field_type)}
            required={is_required}
            className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-2 border-gray-300 rounded"
          />
          <span className="ml-3 text-gray-800 font-medium">{placeholder || 'Check this box'}</span>
        </motion.label>
      );

    case 'multicheckbox':
      const multiCheckboxOptions = getOptionsArray(options);
      console.log('Multi-checkbox options:', multiCheckboxOptions);
      
      if (multiCheckboxOptions.length === 0) {
        return (
          <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
            ⚠️ No options available for this multi-checkbox field. Check your form configuration.
          </div>
        );
      }
      
      return (
        <div className="space-y-3">
          {multiCheckboxOptions.map((option, index) => (
            <motion.label 
              key={index} 
              className="flex items-center p-3 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <input
                type="checkbox"
                value={option.trim()}
                checked={(formData[label] || []).includes(option.trim())}
                onChange={(e) => handleInputChange(label, option.trim(), field_type)}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-2 border-gray-300 rounded"
              />
              <span className="ml-3 text-gray-800 font-medium">{option.trim()}</span>
            </motion.label>
          ))}
        </div>
      );

    case 'date':
      return (
        <input
          type="date"
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={baseClasses}
        />
      );

    case 'time':
      return (
        <input
          type="time"
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={baseClasses}
        />
      );

    case 'datetime':
      return (
        <input
          type="datetime-local"
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={baseClasses}
        />
      );

    case 'file':
      return (
        <div className="space-y-3">
          <div className="relative">
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  handleFileUpload(label, file);
                }
              }}
              required={is_required}
              className="block w-full text-sm text-gray-700 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 hover:bg-gray-100 transition-colors duration-200
                         file:mr-4 file:py-2 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold 
                         file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer file:transition-colors file:duration-200"
            />
          </div>
          {formData[label] && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center p-3 bg-green-50 border-2 border-green-200 rounded-xl"
            >
              <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-green-800 font-medium">File uploaded successfully</span>
            </motion.div>
          )}
        </div>
      );

    default:
      return (
        <input
          type="text"
          placeholder={placeholder}
          value={formData[label] || ''}
          onChange={(e) => handleInputChange(label, e.target.value, field_type)}
          required={is_required}
          className={baseClasses}
        />
      );
  }
};

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 flex items-center justify-center">
        <motion.div
          className="flex flex-col items-center space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-600 font-medium"
          >
            Loading form...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (error && !form) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border-2 border-red-200 text-red-700 px-8 py-6 rounded-2xl shadow-xl max-w-md w-full text-center"
        >
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold mb-2">Error Loading Form</h2>
          <p className="text-gray-600">{error}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200 sticky top-0 z-10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 md:py-6">
            <motion.button
              whileHover={{ scale: 1.05, x: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center px-4 py-2 md:px-6 md:py-3 border-2 border-gray-300 shadow-sm text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 hover:border-blue-300 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Back</span>
            </motion.button>
            
            <div className="text-center flex-1 px-4">
              <h1 className="text-xl md:text-3xl font-bold text-gray-900 truncate">{form?.title}</h1>
              {form?.description && (
                <p className="text-sm md:text-base text-gray-600 mt-1 hidden sm:block">{form.description}</p>
              )}
            </div>
            
            <div className="w-20 md:w-32"></div> {/* Spacer for centering */}
          </div>
        </div>
      </motion.header>

      {/* Form Content */}
      <main className="max-w-4xl mx-auto py-6 md:py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white rounded-2xl md:rounded-3xl shadow-xl border border-gray-200 overflow-hidden"
        >
          <div className="p-6 md:p-10">
            {/* Mobile description */}
            {form?.description && (
              <div className="sm:hidden mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                <p className="text-sm text-gray-700">{form.description}</p>
              </div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 text-green-800 px-6 py-4 rounded-2xl mb-8 shadow-sm"
              >
                <div className="flex items-center">
                  <svg className="w-6 h-6 mr-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold">{success}</span>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 text-red-800 px-6 py-4 rounded-2xl mb-8 shadow-sm"
              >
                <div className="flex items-center">
                  <svg className="w-6 h-6 mr-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold">{error}</span>
                </div>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {form?.fields?.map((field, index) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 * index }}
                  className="space-y-3"
                >
                  <label className="block text-sm md:text-base font-semibold text-gray-800">
                    {field.label}
                    {field.is_required && (
                      <span className="text-red-500 ml-1 text-lg">*</span>
                    )}
                  </label>
                  {renderField(field)}
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="pt-8 border-t-2 border-gray-200"
              >
                <div className="flex flex-col sm:flex-row justify-end space-y-4 sm:space-y-0 sm:space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="w-full sm:w-auto px-8 py-4 border-2 border-gray-300 shadow-sm text-sm md:text-base font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all duration-200"
                  >
                    Cancel
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-4 border-2 border-transparent text-sm md:text-base font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Submitting...</span>
                      </div>
                    ) : (
                      'Submit Form'
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default FormDetail;