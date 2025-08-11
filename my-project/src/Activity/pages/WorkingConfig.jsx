import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, XCircle } from 'lucide-react';

const WorkingConfig = () => {
  const navigate = useNavigate();

  const [workflowType] = useState('Three-Level Approval (Data Recever  → Data Collector → Data Approver → Manager → Admin)');
  const [isLive] = useState(true); // fixed to true and frozen

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <motion.div
      className="max-w-2xl mx-auto mt-12 bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-2">
        <span className="text-lg">⚙️</span>
        Add Workflow
      </h2>

      {/* Workflow Type */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Workflow Type <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={workflowType}
          disabled
          className="w-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-700 rounded-md p-3 cursor-not-allowed"
        />
      </div>

      {/* Is Live */}
      <div className="mb-6 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Is Live <span className="text-red-500">*</span>
        </label>
        <input
          type="checkbox"
          checked={isLive}
          disabled
          className="h-5 w-5 accent-blue-600 dark:accent-blue-500 cursor-not-allowed"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={handleCancel}
          className="p-3 rounded-md bg-red-500 hover:bg-red-600 text-white flex items-center justify-center"
          title="Cancel"
        >
          <XCircle className="h-5 w-5" />
        </button>

        <button
          type="button"
          disabled
          className="p-3 rounded-md bg-blue-300 dark:bg-blue-800 text-white opacity-60 cursor-not-allowed flex items-center justify-center"
          title="Save (Disabled)"
        >
          <Save className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
};

export default WorkingConfig;
