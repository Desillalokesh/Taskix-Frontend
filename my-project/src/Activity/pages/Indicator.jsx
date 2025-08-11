import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../../services/apiService';
import { FaPlus, FaFileExport, FaEdit, FaTrash, FaTable, FaCalendarAlt, FaChartLine, FaUserPlus, FaTools, FaBars, FaTimes } from 'react-icons/fa';

const Indicator = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [indicators, setIndicators] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'
  const itemsPerPage = 5;

  const fetchIndicators = async () => {
    try {
      setIsLoading(true);
      const data = await apiService.request(`/projects/${projectId}/indicators/`);
      setIndicators(data);
    } catch (error) {
      console.error('Error fetching indicators:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteIndicator = async (id) => {
    if (window.confirm('Are you sure you want to delete this indicator?')) {
      try {
        setDeletingId(id);
        await apiService.request(`/indicators/${id}/`, { method: 'DELETE' });
        fetchIndicators(); // Refresh
      } catch (error) {
        console.error('Error deleting indicator:', error);
      } finally {
        setDeletingId(null);
      }
    }
  };

  const exportToExcel = () => {
    const headers = ['S.No', 'Name', 'Activity Type', 'Start Date', 'End Date'];
    const rows = indicators.map(i => [
      i.s_no,
      i.name,
      i.activity_type,
      i.start_date,
      i.end_date,
    ]);
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'indicators.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchIndicators();
  }, []);

  const paginatedData = indicators.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(indicators.length / itemsPerPage);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const tableRowVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3 }
    },
    exit: {
      opacity: 0,
      x: 20,
      transition: { duration: 0.2 }
    }
  };

  const LoadingSkeleton = () => (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
        ))}
      </div>
    </div>
  );

  const ActionButtons = ({ ind, size = "normal" }) => (
    <div className={`flex ${size === 'small' ? 'flex-wrap gap-1' : 'justify-center space-x-3'}`}>
      <motion.button
        onClick={() => navigate(`/project/${projectId}/indicator/${ind.id}`)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`${size === 'small' ? 'p-1.5' : 'p-2'} rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-all duration-200`}
        title="Edit"
      >
        <FaEdit className={`${size === 'small' ? 'w-3 h-3' : 'w-4 h-4'}`} />
      </motion.button>
      <motion.button
        onClick={() => deleteIndicator(ind.id)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        disabled={deletingId === ind.id}
        className={`${size === 'small' ? 'p-1.5' : 'p-2'} rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-all duration-200 disabled:opacity-50`}
        title="Delete"
      >
        {deletingId === ind.id ? (
          <div className={`${size === 'small' ? 'w-3 h-3' : 'w-4 h-4'} border-2 border-red-600 border-t-transparent rounded-full animate-spin`}></div>
        ) : (
          <FaTrash className={`${size === 'small' ? 'w-3 h-3' : 'w-4 h-4'}`} />
        )}
      </motion.button>
      <motion.button
        onClick={() => navigate(`/project/${projectId}/indicator/${ind.id}/assign`)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`${size === 'small' ? 'p-1.5' : 'p-2'} rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 transition-all duration-200`}
        title="Assign User"
      >
        <FaUserPlus className={`${size === 'small' ? 'w-3 h-3' : 'w-4 h-4'}`} />
      </motion.button>
      <motion.button
        onClick={() => navigate(`/project/${projectId}/indicator/${ind.id}/config`)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`${size === 'small' ? 'p-1.5' : 'p-2'} rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 hover:bg-teal-200 dark:hover:bg-teal-900/50 transition-all duration-200`}
        title="Working Config"
      >
        <FaTools className={`${size === 'small' ? 'w-3 h-3' : 'w-4 h-4'}`} />
      </motion.button>
      <motion.button
        onClick={() => navigate(`/config/data-form`, { state: { indicatorName: ind.name } })}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`${size === 'small' ? 'p-1.5' : 'p-2'} rounded-full bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 hover:bg-pink-200 dark:hover:bg-pink-900/50 transition-all duration-200`}
        title="Data Form"
      >
        <FaTable className={`${size === 'small' ? 'w-3 h-3' : 'w-4 h-4'}`} />
      </motion.button>
    </div>
  );

  const CardView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
      <AnimatePresence>
        {paginatedData.map((ind, index) => (
          <motion.div
            key={ind.id}
            variants={tableRowVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 md:p-6 hover:shadow-xl transition-all duration-200"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {ind.s_no}
                </span>
              </div>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
                {ind.activity_type.replace(/_/g, ' ')}
              </span>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 line-clamp-2">
              {ind.name}
            </h3>
            
            <div className="space-y-2 mb-4 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex justify-between">
                <span className="font-medium">Start:</span>
                <span>{new Date(ind.start_date).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">End:</span>
                <span>{new Date(ind.end_date).toLocaleDateString()}</span>
              </div>
            </div>
            
            <ActionButtons ind={ind} size="small" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  if (isLoading) {
    return (
      <div className="p-2 sm:p-4 lg:p-8 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-black min-h-screen">
        <div className="max-w-7xl mx-auto">
          <LoadingSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 lg:p-8 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-black min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header Section */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-3 sm:p-4 lg:p-6 mb-4 sm:mb-6 lg:mb-8"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 lg:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                    <FaChartLine className="text-blue-600 dark:text-blue-400 text-lg lg:text-xl" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
                      Project Indicators
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm lg:text-base">
                      Manage and track your project indicators
                    </p>
                  </div>
                </div>
                
                {/* Mobile Menu Button */}
                <div className="sm:hidden">
                  <motion.button
                    onClick={() => setShowMobileMenu(!showMobileMenu)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                  >
                    {showMobileMenu ? <FaTimes /> : <FaBars />}
                  </motion.button>
                </div>
              </div>

              {/* Desktop Action Buttons */}
              <div className="hidden sm:flex gap-3 justify-end">
                <motion.button
                  onClick={() => setViewMode(viewMode === 'table' ? 'card' : 'table')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white dark:bg-gray-700 border-2 border-purple-200 dark:border-purple-600 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 px-3 lg:px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md"
                  title={`Switch to ${viewMode === 'table' ? 'Card' : 'Table'} View`}
                >
                  {viewMode === 'table' ? <FaTable /> : <FaBars />}
                  <span className="hidden lg:inline font-semibold">
                    {viewMode === 'table' ? 'Card' : 'Table'}
                  </span>
                </motion.button>
                
                <motion.button
                  onClick={exportToExcel}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white dark:bg-gray-700 border-2 border-green-200 dark:border-green-600 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 px-3 lg:px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md"
                  title="Export to Excel"
                >
                  <FaFileExport />
                  <span className="hidden lg:inline font-semibold">Export</span>
                </motion.button>
                
                <motion.button
                  onClick={() => navigate(`/project/${projectId}/indicator`)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 lg:px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl"
                  title="Add Indicator"
                >
                  <FaPlus />
                  <span className="hidden lg:inline font-semibold">Add New</span>
                </motion.button>
              </div>

              {/* Mobile Action Menu */}
              <AnimatePresence>
                {showMobileMenu && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="sm:hidden flex flex-col gap-2"
                  >
                    <motion.button
                      onClick={() => {
                        setViewMode(viewMode === 'table' ? 'card' : 'table');
                        setShowMobileMenu(false);
                      }}
                      className="bg-white dark:bg-gray-700 border-2 border-purple-200 dark:border-purple-600 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md justify-center"
                    >
                      {viewMode === 'table' ? <FaTable /> : <FaBars />}
                      <span className="font-semibold">
                        Switch to {viewMode === 'table' ? 'Card' : 'Table'} View
                      </span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => {
                        exportToExcel();
                        setShowMobileMenu(false);
                      }}
                      className="bg-white dark:bg-gray-700 border-2 border-green-200 dark:border-green-600 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md justify-center"
                    >
                      <FaFileExport />
                      <span className="font-semibold">Export to Excel</span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => {
                        navigate(`/project/${projectId}/indicator`);
                        setShowMobileMenu(false);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl justify-center"
                    >
                      <FaPlus />
                      <span className="font-semibold">Add New Indicator</span>
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 lg:p-6">
              <div className="flex items-center">
                <div className="p-2 lg:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <FaTable className="text-blue-600 dark:text-blue-400" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">Total Indicators</p>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">{indicators.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 lg:p-6">
              <div className="flex items-center">
                <div className="p-2 lg:p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <FaCalendarAlt className="text-green-600 dark:text-green-400" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">Active This Month</p>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                    {indicators.filter(i => {
                      const now = new Date();
                      const start = new Date(i.start_date);
                      const end = new Date(i.end_date);
                      return start <= now && end >= now;
                    }).length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 lg:p-6 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center">
                <div className="p-2 lg:p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <FaChartLine className="text-purple-600 dark:text-purple-400" />
                </div>
                <div className="ml-4">
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">Activity Types</p>
                  <p className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                    {new Set(indicators.map(i => i.activity_type)).size}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content Section */}
          <motion.div
            variants={itemVariants}
            className="bg-white dark:bg-gray-800 rounded-xl lg:rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-gray-800 dark:to-gray-800 px-3 sm:px-4 lg:px-6 py-3 lg:py-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white">
                Indicators Overview
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
                {indicators.length} total indicators • Page {currentPage} of {totalPages}
              </p>
            </div>

            <div className="p-3 sm:p-4 lg:p-6">
              {viewMode === 'card' ? (
                <CardView />
              ) : (
                <div className="overflow-x-auto -mx-3 sm:-mx-4 lg:-mx-6">
                  <div className="inline-block min-w-full align-middle">
                    <table className="min-w-full">
                      <thead className="bg-gray-100 dark:bg-gray-700/50">
                        <tr>
                          <th className="px-3 lg:px-6 py-3 lg:py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                            S.No
                          </th>
                          <th className="px-3 lg:px-6 py-3 lg:py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                            Indicator Name
                          </th>
                          <th className="px-3 lg:px-6 py-3 lg:py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hidden sm:table-cell">
                            Activity Type
                          </th>
                          <th className="px-3 lg:px-6 py-3 lg:py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">
                            Start Date
                          </th>
                          <th className="px-3 lg:px-6 py-3 lg:py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider hidden md:table-cell">
                            End Date
                          </th>
                          <th className="px-3 lg:px-6 py-3 lg:py-4 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        <AnimatePresence>
                          {paginatedData.length > 0 ? (
                            paginatedData.map((ind, index) => (
                              <motion.tr
                                key={ind.id}
                                variants={tableRowVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className={`
                                  ${index % 2 === 0 
                                    ? 'bg-white dark:bg-gray-800' 
                                    : 'bg-gray-50 dark:bg-gray-700/30'
                                  }
                                  hover:bg-blue-50 dark:hover:bg-blue-900/20 
                                  transition-all duration-200 cursor-pointer
                                `}
                                whileHover={{ scale: 1.01 }}
                              >
                                <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap">
                                  <div className="flex items-center justify-center w-6 h-6 lg:w-8 lg:h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                    <span className="text-xs lg:text-sm font-semibold text-blue-600 dark:text-blue-400">
                                      {ind.s_no}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-3 lg:px-6 py-3 lg:py-4">
                                  <div className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                                    {ind.name}
                                  </div>
                                  <div className="sm:hidden mt-1">
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
                                      {ind.activity_type.replace(/_/g, ' ')}
                                    </span>
                                  </div>
                                  <div className="md:hidden mt-1 text-xs text-gray-600 dark:text-gray-300">
                                    {new Date(ind.start_date).toLocaleDateString()} - {new Date(ind.end_date).toLocaleDateString()}
                                  </div>
                                </td>
                                <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap hidden sm:table-cell">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
                                    {ind.activity_type.replace(/_/g, ' ')}
                                  </span>
                                </td>
                                <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-600 dark:text-gray-300 hidden md:table-cell">
                                  {new Date(ind.start_date).toLocaleDateString()}
                                </td>
                                <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-600 dark:text-gray-300 hidden md:table-cell">
                                  {new Date(ind.end_date).toLocaleDateString()}
                                </td>
                                <td className="px-3 lg:px-6 py-3 lg:py-4 whitespace-nowrap text-center">
                                  <ActionButtons ind={ind} size={window.innerWidth < 640 ? "small" : "normal"} />
                                </td>
                              </motion.tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="6" className="px-3 lg:px-6 py-8 lg:py-12 text-center">
                                <div className="flex flex-col items-center space-y-4">
                                  <div className="p-4 lg:p-6 bg-gray-100 dark:bg-gray-700 rounded-full">
                                    <FaTable className="w-6 h-6 lg:w-8 lg:h-8 text-gray-400 dark:text-gray-500" />
                                  </div>
                                  <div>
                                    <h3 className="text-base lg:text-lg font-medium text-gray-900 dark:text-white">
                                      No indicators found
                                    </h3>
                                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                                      Get started by creating your first indicator
                                    </p>
                                  </div>
                                  <motion.button
                                    onClick={() => navigate(`/project/${projectId}/indicator`)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 lg:px-6 py-2 rounded-xl flex items-center gap-2 transition-all duration-200"
                                  >
                                    <FaPlus />
                                    Add First Indicator
                                  </motion.button>
                                </div>
                              </td>
                            </tr>
                          )}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <motion.div
              variants={itemVariants}
              className="flex justify-center mt-4 sm:mt-6 lg:mt-8"
            >
              <div className="flex flex-wrap justify-center gap-1 sm:gap-2 bg-white dark:bg-gray-800 rounded-xl p-2 shadow-lg border border-gray-200 dark:border-gray-700">
                {Array.from({ length: totalPages }, (_, i) => (
                  <motion.button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`
                      px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm
                      ${currentPage === i + 1
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/50'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }
                    `}
                  >
                    {i + 1}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Indicator;