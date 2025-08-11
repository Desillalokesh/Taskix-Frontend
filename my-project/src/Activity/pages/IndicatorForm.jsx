// Enhanced IndicatorForm.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiService from '../../services/apiService';
import toast from 'react-hot-toast';

const IndicatorForm = () => {
  const { projectId, indicatorId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isEdit = Boolean(indicatorId);
  const [formData, setFormData] = useState({
    name: '',
    start_date: '',
    end_date: '',
    activity_type: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const activityOptions = [
    { value: 'individual', label: 'Individual' },
    { value: 'activity_meeting', label: 'Activity Meeting' },
    { value: 'artisan_attended_training', label: 'Artisan Attended Training' },
    { value: 'assets', label: 'Assets' },
    { value: 'forest_activity', label: 'Forest Activity' },
    { value: 'group_activity_1', label: 'Group Activity 1' },
    { value: 'household_activity', label: 'Household Activity' },
    { value: 'individual_activity_1', label: 'Individual Activity 1' },
    { value: 'activity_indivial', label: 'Activity indivial' },
    { value: 'artisan_skill_training', label: 'Artisan Skill Training' },
    { value: 'cfr_data', label: 'CFR Data' },
    { value: 'groups', label: 'Groups' },
    { value: 'households', label: 'Households' },
    { value: 'households_testing', label: 'Households Testing' },
    { value: 'meeting_with_artisans', label: 'Meeting with Artisans' },
    { value: 'sidbi_households', label: 'SIDBI Households' },
    { value: 'home_made', label: 'home made' },

  ];

  useEffect(() => {
    if (isEdit) {
      setIsLoading(true);
      apiService
        .request(`/indicators/${indicatorId}/`)
        .then((data) => {
          setFormData(data);
          setIsLoading(false);
        })
        .catch(() => {
          toast.error('Failed to load indicator');
          setIsLoading(false);
        });
    }
  }, [indicatorId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => navigate(`/activities/${projectId}/indicator`);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (isEdit) {
        await apiService.request(`/indicators/${indicatorId}/`, {
          method: 'PUT',
          body: formData,
        });
        toast.success('Indicator updated successfully');
      } else {
        await apiService.request(`/projects/${projectId}/indicators/`, {
          method: 'POST',
          body: formData,
        });
        toast.success('Indicator added successfully');
      }
      handleCancel();
    } catch (error) {
      toast.error('Failed to save indicator');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  const buttonVariants = {
    hover: {
      scale: 1.02,
      transition: { duration: 0.2 }
    },
    tap: {
      scale: 0.98,
      transition: { duration: 0.1 }
    }
  };

  if (isLoading && isEdit) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center min-h-[400px]"
      >
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading indicator...</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-4xl mx-auto p-6"
    >
      {/* Header with Back Button */}
      <motion.div variants={itemVariants} className="flex items-center mb-8">
        <motion.button
          onClick={handleCancel}
          whileHover={{ scale: 1.05, x: -2 }}
          whileTap={{ scale: 0.95 }}
          className="group mr-4 p-3 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md"
          title="Back to Indicators"
        >
          <svg 
            className="w-5 h-5 text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </motion.button>
        
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Indicator' : 'Create New Indicator'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {isEdit ? 'Update indicator details' : 'Add a new indicator to your project'}
          </p>
        </div>
      </motion.div>

      {/* Form Card */}
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-800 px-8 py-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Indicator Details
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
            Fill in the information below to {isEdit ? 'update' : 'create'} your indicator
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Name Field */}
            <motion.div
              variants={itemVariants}
              className="col-span-1 md:col-span-2"
            >
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Indicator Name
              </label>
              <motion.input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                required
                whileFocus={{ scale: 1.01 }}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 
                  ${focusedField === 'name' 
                    ? 'border-blue-500 shadow-md shadow-blue-100 dark:shadow-blue-900/30' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
                  placeholder-gray-500 dark:placeholder-gray-400
                  focus:outline-none focus:ring-0`}
                placeholder="Enter indicator name"
              />
            </motion.div>

            {/* Start Date Field */}
            <motion.div variants={itemVariants}>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Start Date
              </label>
              <motion.input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                onFocus={() => setFocusedField('start_date')}
                onBlur={() => setFocusedField(null)}
                required
                whileFocus={{ scale: 1.01 }}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 
                  ${focusedField === 'start_date' 
                    ? 'border-blue-500 shadow-md shadow-blue-100 dark:shadow-blue-900/30' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
                  focus:outline-none focus:ring-0`}
              />
            </motion.div>

            {/* End Date Field */}
            <motion.div variants={itemVariants}>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                End Date
              </label>
              <motion.input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                onFocus={() => setFocusedField('end_date')}
                onBlur={() => setFocusedField(null)}
                required
                whileFocus={{ scale: 1.01 }}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 
                  ${focusedField === 'end_date' 
                    ? 'border-blue-500 shadow-md shadow-blue-100 dark:shadow-blue-900/30' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
                  focus:outline-none focus:ring-0`}
              />
            </motion.div>

            {/* Activity Type Field */}
            <motion.div variants={itemVariants} className="col-span-1 md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Activity Type
              </label>
              <motion.select
                name="activity_type"
                value={formData.activity_type}
                onChange={handleChange}
                onFocus={() => setFocusedField('activity_type')}
                onBlur={() => setFocusedField(null)}
                required
                whileFocus={{ scale: 1.01 }}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 
                  ${focusedField === 'activity_type' 
                    ? 'border-blue-500 shadow-md shadow-blue-100 dark:shadow-blue-900/30' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                  bg-white dark:bg-gray-800 text-gray-900 dark:text-white 
                  focus:outline-none focus:ring-0`}
              >
                <option value="">-- Select Activity Type --</option>
                {activityOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </motion.select>
            </motion.div>
          </div>

          {/* Action Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex justify-end space-x-4 mt-10 pt-6 border-t border-gray-200 dark:border-gray-700"
          >
            <motion.button
              type="button"
              onClick={handleCancel}
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              className="px-8 py-3 rounded-xl font-semibold border-2 border-gray-300 dark:border-gray-600 
                text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 
                hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500
                transition-all duration-200 shadow-sm hover:shadow-md"
              disabled={isLoading}
            >
              Cancel
            </motion.button>
            
            <motion.button
              type="submit"
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              disabled={isLoading}
              className="px-8 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 
                transition-all duration-200 shadow-lg hover:shadow-xl
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600
                relative overflow-hidden"
            >
              {isLoading ? (
                <span className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </span>
              ) : (
                <span className="flex items-center">
                  {isEdit ? (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Update Indicator
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Create Indicator
                    </>
                  )}
                </span>
              )}
            </motion.button>
          </motion.div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default IndicatorForm;