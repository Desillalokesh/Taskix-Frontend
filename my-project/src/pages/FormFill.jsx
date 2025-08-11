import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import apiService from '../form-table/apiService';
import useDarkMode from '../hooks/useDarkMode';

const FormFill = () => {
  const { formId } = useParams();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submissionData, setSubmissionData] = useState({});
  const [errors, setErrors] = useState({});
  const [passwordHint, setPasswordHint] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync dark mode
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Fetch form data
  useEffect(() => {
    const fetchForm = async () => {
      try {
        setLoading(true);
        const formData = await apiService.getForm(formId);
        setForm(formData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching form:', error);
        toast.error('Failed to load form');
        setLoading(false);
      }
    };

    if (formId) {
      fetchForm();
    }
  }, [formId]);

  const handleSubmissionChange = async (label, value) => {
    const field = form?.fields.find(f => f.label === label);

    if (field?.field_type === 'file' || field?.field_type === 'image') {
      try {
        const uploaded = await apiService.uploadFile(value, label);
        setSubmissionData(prev => ({ 
          ...prev, 
          [label]: uploaded.file_url || uploaded.path || uploaded.url 
        }));
      } catch (error) {
        toast.error('File upload failed');
      }
      return;
    }

    if (field?.field_type === 'password') {
      const hint = apiService.getPasswordValidationStatus(value);
      setPasswordHint(prev => ({ ...prev, [label]: hint }));
    }

    setSubmissionData(prev => ({ ...prev, [label]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form) return;

    setIsSubmitting(true);
    
    try {
      // Validate form data
      const { isValid, errors: validationErrors } = apiService.validateFormData(submissionData, form.fields);
      
      if (!isValid) {
        setErrors(validationErrors);
        toast.error('Please fix the errors before submitting.');
        setIsSubmitting(false);
        return;
      }

      // Clear errors
      setErrors({});

      // Submit form
      await apiService.createFormSubmission(form.id, submissionData);
      toast.success('Form submitted successfully!');
      
      // Navigate back to forms list or wherever appropriate
      navigate('/config/data-form'); // Adjust this path according to your routing setup
      
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error('Failed to submit form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPasswordHint = (hint) => (
    <ul className="text-xs mt-2 space-y-1 list-none">
      <li className={`flex items-center gap-2 ${hint.minLength ? 'text-blue-600' : 'text-red-500'}`}>
        <span className="text-sm">{hint.minLength ? '✓' : '✗'}</span>
        At least 6 characters
      </li>
      <li className={`flex items-center gap-2 ${hint.hasUppercase ? 'text-blue-600' : 'text-red-500'}`}>
        <span className="text-sm">{hint.hasUppercase ? '✓' : '✗'}</span>
        One uppercase letter
      </li>
      <li className={`flex items-center gap-2 ${hint.hasLowercase ? 'text-blue-600' : 'text-red-500'}`}>
        <span className="text-sm">{hint.hasLowercase ? '✓' : '✗'}</span>
        One lowercase letter
      </li>
      <li className={`flex items-center gap-2 ${hint.hasNumber ? 'text-blue-600' : 'text-red-500'}`}>
        <span className="text-sm">{hint.hasNumber ? '✓' : '✗'}</span>
        One number
      </li>
      <li className={`flex items-center gap-2 ${hint.hasSpecialChar ? 'text-blue-600' : 'text-red-500'}`}>
        <span className="text-sm">{hint.hasSpecialChar ? '✓' : '✗'}</span>
        One special character
      </li>
    </ul>
  );

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg">Loading form...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Form Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The requested form could not be found.</p>
          <button 
            onClick={() => navigate('/config/data-form')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all duration-200"
          >
            Back to Forms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-8 transition-all duration-500 ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button 
            onClick={() => navigate('/config/data-form')}
            className="mb-4 px-4 py-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-colors duration-200 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Forms
          </button>
          
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold mb-2">{form.title}</h1>
            {form.description && (
              <p className="text-blue-100 text-lg">{form.description}</p>
            )}
          </div>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-blue-100 dark:border-gray-700"
        >
          <form onSubmit={handleSubmit} className="p-8">
            <div className="space-y-6">
              {form.fields.map((field, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="space-y-2"
                >
                  <label className="block font-medium text-gray-700 dark:text-gray-300">
                    {field.label} 
                    {field.is_required && <span className="text-red-500 ml-1">*</span>}
                  </label>

                  {/* Text, Email, Number, Password, URL inputs */}
                  {['text', 'email', 'number', 'password', 'url'].includes(field.field_type) && (
                    <input 
                      type={field.field_type} 
                      placeholder={field.placeholder} 
                      required={field.is_required}
                      minLength={field.min_length || undefined}
                      maxLength={field.max_length || undefined}
                      onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                    />
                  )}

                  {/* Textarea */}
                  {field.field_type === 'textarea' && (
                    <textarea 
                      placeholder={field.placeholder} 
                      required={field.is_required}
                      minLength={field.min_length || undefined}
                      maxLength={field.max_length || undefined}
                      onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white resize-none"
                      rows={4}
                    />
                  )}

                  {/* Date input */}
                  {field.field_type === 'date' && (
                    <input 
                      type="date" 
                      required={field.is_required}
                      onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                    />
                  )}
                  
                  {/* Time input */}
                  {field.field_type === 'time' && (
                    <input 
                      type="time" 
                      required={field.is_required}
                      onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                    />
                  )}
                  
                  {/* DateTime input */}
                  {field.field_type === 'datetime' && (
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="date" 
                        required={field.is_required}
                        onChange={e => handleSubmissionChange(field.label, { ...(submissionData[field.label] || {}), date: e.target.value })} 
                        className="p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                      />
                      <input 
                        type="time" 
                        onChange={e => handleSubmissionChange(field.label, { ...(submissionData[field.label] || {}), time: e.target.value })} 
                        className="p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                      />
                    </div>
                  )}

                  {/* Color input */}
                  {field.field_type === 'color' && (
                    <input 
                      type="color" 
                      required={field.is_required}
                      onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                      className="w-20 h-12 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200"
                    />
                  )}
                  
                  {/* Range input */}
                  {field.field_type === 'range' && (
                    <div className="space-y-2">
                      <input 
                        type="range" 
                        min={field.min_length || 0}
                        max={field.max_length || 100}
                        onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                        className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Value: {submissionData[field.label] || (field.min_length || 0)}
                      </div>
                    </div>
                  )}
                  
                  {/* File input */}
                  {field.field_type === 'file' && (
                    <input 
                      type="file" 
                      required={field.is_required}
                      onChange={e => handleSubmissionChange(field.label, e.target.files[0])} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                    />
                  )}
                  
                  {/* Image input */}
                  {field.field_type === 'image' && (
                    <input 
                      type="file" 
                      accept="image/*" 
                      required={field.is_required}
                      onChange={e => handleSubmissionChange(field.label, e.target.files[0])} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                    />
                  )}

                  {/* Select dropdown */}
                  {field.field_type === 'select' && (
                    <select 
                      required={field.is_required}
                      onChange={e => handleSubmissionChange(field.label, e.target.value)} 
                      className="w-full p-3 border-2 border-blue-200 dark:border-gray-600 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all duration-200 bg-white dark:bg-gray-800 text-black dark:text-white"
                    >
                      <option value="">-- Select --</option>
                      {(field.options || []).map((opt, idx) => (
                        <option key={idx} value={opt}>{opt}</option>
                      ))}
                    </select>
                  )}

                  {/* Radio buttons */}
                  {field.field_type === 'radio' && (
                    <div className="space-y-2">
                      {(field.options || []).map((opt, idx) => (
                        <label key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer">
                          <input 
                            type="radio" 
                            name={`radio-${field.label}`} 
                            value={opt} 
                            required={field.is_required}
                            onChange={() => handleSubmissionChange(field.label, opt)}
                            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-gray-700 dark:text-gray-300">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {/* Checkboxes */}
                  {field.field_type === 'checkbox' && (
                    <div className="space-y-2">
                      {(field.options || []).map((opt, idx) => (
                        <label key={idx} className="flex items-center gap-3 p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer">
                          <input
                            type="checkbox"
                            value={opt}
                            onChange={e => {
                              const prev = submissionData[field.label] || [];
                              const newValue = e.target.checked 
                                ? [...prev, opt] 
                                : prev.filter(item => item !== opt);
                              handleSubmissionChange(field.label, newValue);
                            }}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-gray-700 dark:text-gray-300">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}

                  {/* Error display */}
                  {errors[field.label] && (
                    <p className="text-red-500 text-sm flex items-center gap-1">
                      <span>⚠</span>
                      {errors[field.label]}
                    </p>
                  )}
                  
                  {/* Password hint */}
                  {field.field_type === 'password' && passwordHint[field.label] && (
                    <div className="p-3 bg-blue-50 dark:bg-gray-700 rounded-lg">
                      {renderPasswordHint(passwordHint[field.label])}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Submit button */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-4">
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </div>
                  ) : (
                    'Submit Form'
                  )}
                </button>
                
                <button 
                  type="button"
                  onClick={() => navigate('/config/data-form')}
                  className="px-8 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-2 border-gray-300 dark:border-gray-600 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default FormFill;