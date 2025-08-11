import React, { useEffect, useState } from 'react';
import { useParams, Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiService from '../services/apiService'; // Adjust path if needed

const Activities = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('');

  useEffect(() => {
    if (projectId) {
      apiService.fetchProjectById(projectId)
        .then((data) => {
          setProjectName(data.name || 'Unnamed Project');
        })
        .catch(() => {
          setProjectName('Project not found');
        });
    }
  }, [projectId]);

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors duration-300 p-4 sm:p-8 relative">
      
      {/* 🔙 Top-Right Arrow */}
      <button
        onClick={() => navigate('/project')}
        title="Back to Projects"
        className="absolute top-4 right-4 p-2 bg-gray-200 dark:bg-gray-800 rounded-full hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
      >
        <svg className="w-6 h-6 text-gray-800 dark:text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <motion.h2
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-1xl sm:text-2xl font-bold mb-1"
      >
        Project Activities: {projectName}
      </motion.h2>

      {/* Tab Navigation */}
      <div className="flex gap-4 mb-6 border-b border-gray-300 dark:border-gray-700">
        <NavLink
          to="donor"
          className={({ isActive }) =>
            `pb-2 px-2 border-b-2 ${
              isActive
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-blue-500'
            }`
          }
        >
          Donor
        </NavLink>
        <NavLink
          to="indicator"
          className={({ isActive }) =>
            `pb-2 px-3 border-b-2 ${
              isActive
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-blue-500'
            }`
          }
        >
          Indicator
        </NavLink>
      </div>

      {/* Render nested component */}
      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
        <Outlet />
      </div>
    </div>
  );
};

export default Activities;
