import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers, getUserById, deleteUser, createUser, updateUser } from '../redux/userConfigSlice';
import UserModal from '../components/UserModal';
import apiService from '../services/apiService';

import { motion, AnimatePresence } from 'framer-motion';
import { exportToExcel, exportToCSV } from '../utils/exportUtils';
const UserConfig = () => {
  const dispatch = useDispatch();
  const { users } = useSelector(state => state.userConfig);

  const [showFilters, setShowFilters] = useState(false);
const [filterValues, setFilterValues] = useState({
  name: '',
  role: '',
  mobile: ''
});  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter users based on filter values
  const filteredUsers = users.filter(user => {
    return Object.entries(filterValues).every(([key, value]) => {
      if (!value) return true;
      const userValue = key === 'name' 
        ? `${user.first_name} ${user.last_name}`.toLowerCase()
        : user[key]?.toString().toLowerCase();
      return userValue?.includes(value.toLowerCase());
    });
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterValues]);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleFilterChange = (e) => {
    setFilterValues({ ...filterValues, [e.target.name]: e.target.value });
  };
const clearFilters = () => {
  setFilterValues({
    name: '',
    role: '',
    mobile: ''
  });
  setCurrentPage(1);
  dispatch(fetchUsers());
};
const applyFilters = () => {
  setCurrentPage(1);
  // Clean filter values - remove empty strings
  const cleanFilters = Object.entries(filterValues).reduce((acc, [key, value]) => {
    if (value && value.trim() !== '') {
      acc[key] = value.trim();
    }
    return acc;
  }, {});
  dispatch(fetchUsers(cleanFilters));
};
  const handleEdit = (id) => {
    dispatch(getUserById(id)).then((res) => {
      if (res.payload) {
        setEditingUser(res.payload);
        setEditMode(true);
        setShowModal(true);
      }
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      dispatch(deleteUser(id));
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const PaginationButton = ({ page, active, onClick, disabled, children }) => (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      className={`
        px-2 py-1 sm:px-3 sm:py-2 mx-0.5 sm:mx-1 rounded-lg sm:rounded-xl backdrop-blur-lg border-2 font-medium transition-all duration-300 text-xs sm:text-sm
        ${active 
          ? 'bg-blue-500/80 border-blue-400/50 text-white shadow-lg shadow-blue-500/25' 
          : disabled
            ? 'bg-white/10 border-white/20 text-gray-400 cursor-not-allowed'
            : 'bg-white/20 border-white/30 text-blue-600 dark:text-blue-400 hover:bg-white/30 hover:border-blue-400/50 hover:shadow-lg hover:shadow-blue-500/10'
        }
      `}
    >
      {children || page}
    </motion.button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-white dark:from-gray-900 dark:via-blue-900/10 dark:to-black relative">
      {/* Glassmorphism Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 p-3 sm:p-4 md:p-6 lg:p-8">
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 mb-6 sm:mb-8"
        >
          <div className="relative">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 dark:from-blue-400 dark:to-blue-600 bg-clip-text text-transparent tracking-wide">
              User Management
            </h2>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="h-1 bg-gradient-to-r from-blue-500 to-blue-600 mt-2 rounded-full"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              onClick={() => setShowFilters(!showFilters)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-3 rounded-xl backdrop-blur-lg bg-white/20 dark:bg-white/10 text-blue-600 dark:text-blue-400 font-semibold
                       border-2 border-white/30 dark:border-white/20 hover:bg-white/30 dark:hover:bg-white/20
                       transition-all duration-300 transform hover:shadow-lg hover:shadow-blue-500/10 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
                </svg>
                <span className="text-sm sm:text-base">Filter</span>
              </span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => exportToExcel(filteredUsers, 'users')}
              className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition-all duration-300 transform hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-green-500/30"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm sm:text-base">Export Excel</span>
              </span>
            </motion.button>

            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              onClick={() => {
                setEditMode(false);
                setEditingUser(null);
                setShowModal(true);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-3 rounded-xl backdrop-blur-lg bg-blue-500/80 dark:bg-blue-600/80 
                       text-white font-semibold border-2 border-blue-400/50 dark:border-blue-500/50
                       hover:bg-blue-600/90 dark:hover:bg-blue-700/90 hover:shadow-lg hover:shadow-blue-500/25
                       transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="text-sm sm:text-base">New User</span>
              </span>
            </motion.button>
          </div>
        </motion.div>

        {/* Filter Section */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-6 sm:mb-8 overflow-hidden"
            >
              <div className="relative backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 shadow-xl rounded-2xl p-4 sm:p-6">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-50/20 to-white/20 dark:from-blue-900/20 dark:to-gray-900/20 rounded-2xl"></div>
                <div className="relative">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Filter Options</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name</label>
                      <input
                        type="text"
                        name="name"
                        placeholder="Search by Name"
                        value={filterValues.name || ''}
onChange={handleFilterChange}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 rounded-xl backdrop-blur-lg bg-white/30 dark:bg-white/10 
                                 border-2 border-white/40 dark:border-white/20 text-gray-900 dark:text-white text-sm sm:text-base
                                 placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:outline-none 
                                 focus:ring-2 focus:ring-blue-500/30 transition-all duration-300"
                      />
                    </motion.div>
                    
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Role</label>
                      <input
                        type="text"
                        name="role"
                        placeholder="Search by Role"
                        value={filterValues.role || ''}
onChange={handleFilterChange}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 rounded-xl backdrop-blur-lg bg-white/30 dark:bg-white/10 
                                 border-2 border-white/40 dark:border-white/20 text-gray-900 dark:text-white text-sm sm:text-base
                                 placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:outline-none 
                                 focus:ring-2 focus:ring-blue-500/30 transition-all duration-300"
                      />
                    </motion.div>
                    
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="sm:col-span-2 lg:col-span-1"
                    >
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Mobile</label>
                      <input
                        type="text"
                        name="mobile"
                        placeholder="Search by Mobile"
                        value={filterValues.mobile || ''}
onChange={handleFilterChange}
                        className="w-full px-3 py-2 sm:px-4 sm:py-3 rounded-xl backdrop-blur-lg bg-white/30 dark:bg-white/10 
                                 border-2 border-white/40 dark:border-white/20 text-gray-900 dark:text-white text-sm sm:text-base
                                 placeholder-gray-500 dark:placeholder-gray-400 focus:border-blue-500 focus:outline-none 
                                 focus:ring-2 focus:ring-blue-500/30 transition-all duration-300"
                      />
                    </motion.div>
                  </div>
                  
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    onClick={applyFilters}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-4 sm:mt-6 w-full sm:w-auto px-6 py-2 sm:px-8 sm:py-3 rounded-xl backdrop-blur-lg bg-blue-500/80 
                             text-white font-semibold border-2 border-blue-400/50 hover:bg-blue-600/90
                             transition-all duration-300 transform hover:shadow-lg hover:shadow-blue-500/25 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  >
                    Apply Filters
                  </motion.button>
                  <motion.button
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.5 }}
  onClick={clearFilters}
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  className="mt-2 sm:mt-0 sm:ml-4 w-full sm:w-auto px-6 py-2 sm:px-8 sm:py-3 rounded-xl backdrop-blur-lg bg-gray-500/80 
           text-white font-semibold border-2 border-gray-400/50 hover:bg-gray-600/90
           transition-all duration-300 transform hover:shadow-lg hover:shadow-gray-500/25 focus:outline-none focus:ring-2 focus:ring-gray-500/30"
>
  Clear Filters
</motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-4 sm:mb-6 flex flex-col sm:flex-row gap-2 sm:gap-4 sm:justify-between sm:items-center"
        >
          <div className="backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 rounded-xl px-3 py-2 sm:px-6 sm:py-3">
            <span className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Total Users: </span>
            <span className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400">{filteredUsers.length}</span>
          </div>
          <div className="backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 rounded-xl px-3 py-2 sm:px-6 sm:py-3">
            <span className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Page: </span>
            <span className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400">{currentPage} of {totalPages || 1}</span>
          </div>
        </motion.div>

        {/* Mobile Cards View */}
        <div className="block md:hidden">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            {currentUsers.length === 0 ? (
              <div className="relative backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 shadow-2xl rounded-2xl p-8">
                <div className="flex flex-col items-center justify-center">
                  <svg className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <p className="text-lg font-medium text-gray-500 dark:text-gray-400 text-center">No users found</p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 text-center">Create your first user to get started</p>
                </div>
              </div>
            ) : currentUsers.map((user, index) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="relative backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 shadow-xl rounded-2xl p-4"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-blue-50/10 dark:from-white/5 dark:to-blue-900/5 rounded-2xl"></div>
                <div className="relative">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{user.first_name} {user.last_name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">@{user.username}</p>
                    </div>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full backdrop-blur-lg bg-blue-500/20 
                                   text-blue-800 dark:text-blue-200 border border-blue-400/30 dark:border-blue-500/30">
                     {user.role || 'No Role'}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{user.mobile}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <motion.button 
                      onClick={() => handleEdit(user.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-3 py-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 
                               font-medium transition-colors duration-200 flex items-center justify-center gap-2 rounded-lg
                               backdrop-blur-lg bg-blue-500/10 border border-blue-400/30"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit
                    </motion.button>
                    <motion.button 
                      onClick={() => handleDelete(user.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex-1 px-3 py-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 
                               font-medium transition-colors duration-200 flex items-center justify-center gap-2 rounded-lg
                               backdrop-blur-lg bg-red-500/10 border border-red-400/30"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="relative backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 shadow-2xl rounded-2xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-blue-50/10 dark:from-white/5 dark:to-blue-900/5"></div>
            
            <div className="relative overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead className="bg-gradient-to-r from-blue-500/80 to-blue-600/80 backdrop-blur-lg text-white">
                  <tr>
                    <th className="px-4 py-3 lg:px-6 lg:py-4 text-left text-xs lg:text-sm font-bold uppercase tracking-wider">Username</th>
                    <th className="px-4 py-3 lg:px-6 lg:py-4 text-left text-xs lg:text-sm font-bold uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 lg:px-6 lg:py-4 text-left text-xs lg:text-sm font-bold uppercase tracking-wider">Email</th>
                    <th className="px-4 py-3 lg:px-6 lg:py-4 text-left text-xs lg:text-sm font-bold uppercase tracking-wider">Mobile</th>
                    <th className="px-4 py-3 lg:px-6 lg:py-4 text-left text-xs lg:text-sm font-bold uppercase tracking-wider">Role</th>
                    <th className="px-4 py-3 lg:px-6 lg:py-4 text-left text-xs lg:text-sm font-bold uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/20 dark:divide-white/10">
                  {currentUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <svg className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                          </svg>
                          <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No users found</p>
                          <p className="text-sm text-gray-400 dark:text-gray-500">Create your first user to get started</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentUsers.map((user, index) => (
                    <motion.tr 
                      key={user.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="hover:bg-white/10 dark:hover:bg-white/5 transition-all duration-200"
                    >
                      <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {user.username}
                      </td>
                      <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {user.first_name} {user.last_name}
                      </td>
                      <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {user.email}
                      </td>
                      <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {user.mobile}
                      </td>
                      <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full backdrop-blur-lg bg-blue-500/20 
                                       text-blue-800 dark:text-blue-200 border border-blue-400/30 dark:border-blue-500/30">
                          {user.role || 'No Role'}
                        </span>
                      </td>
                      <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2 lg:gap-3">
                          <motion.button 
                            onClick={() => handleEdit(user.id)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 
                                     font-medium transition-colors duration-200 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span className="hidden lg:inline">Edit</span>
                          </motion.button>
                          <motion.button 
                            onClick={() => handleDelete(user.id)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 
                                     font-medium transition-colors duration-200 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            <span className="hidden lg:inline">Delete</span>
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Pagination */}
        {filteredUsers.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-6 sm:mt-8 flex justify-center items-center"
          >
            <div className="backdrop-blur-xl bg-white/20 dark:bg-white/10 border-2 border-white/30 dark:border-white/20 rounded-xl p-2 sm:p-4">
              <div className="flex items-center gap-1 sm:gap-2">
                <PaginationButton
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </PaginationButton>
                
                {/* Show limited pagination buttons on mobile */}
                <div className="flex sm:hidden">
                  {totalPages <= 3 ? (
                    [...Array(totalPages)].map((_, index) => (
                      <PaginationButton
                        key={index + 1}
                        page={index + 1}
                        active={currentPage === index + 1}
                        onClick={() => handlePageChange(index + 1)}
                      />
                    ))
                  ) : (
                    <>
                      <PaginationButton
                        page={1}
                        active={currentPage === 1}
                        onClick={() => handlePageChange(1)}
                      />
                      {currentPage > 2 && (
                        <span className="px-2 py-1 text-gray-500 text-xs">...</span>
                      )}
                      {currentPage !== 1 && currentPage !== totalPages && (
                        <PaginationButton
                          page={currentPage}
                          active={true}
                          onClick={() => handlePageChange(currentPage)}
                        />
                      )}
                      {currentPage < totalPages - 1 && (
                        <span className="px-2 py-1 text-gray-500 text-xs">...</span>
                      )}
                      {totalPages > 1 && (
                        <PaginationButton
                          page={totalPages}
                          active={currentPage === totalPages}
                          onClick={() => handlePageChange(totalPages)}
                        />
                      )}
                    </>
                  )}
                </div>
                
                {/* Show all pagination buttons on desktop */}
                <div className="hidden sm:flex">
                  {[...Array(totalPages)].map((_, index) => (
                    <PaginationButton
                      key={index + 1}
                      page={index + 1}
                      active={currentPage === index + 1}
                      onClick={() => handlePageChange(index + 1)}
                    />
                  ))}
                </div>
                
                <PaginationButton
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </PaginationButton>
              </div>
            </div>
          </motion.div>
        )}

        {/* Modal */}
        {showModal && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <UserModal
            onClose={() => setShowModal(false)}
            isEdit={editMode}
            editingUser={editingUser}
            isSidebarOpen={sidebarOpen}
          />
          </div>
        )}
      </div>
    </div>
  );
};

export default UserConfig;