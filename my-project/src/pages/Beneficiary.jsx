import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Home, 
  User, 
  FileText, 
  Download, 
  Search, 
  Filter, 
  Calendar,
  BarChart3,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Eye,
  FileSpreadsheet,
  AlertCircle,
  Loader2,
  X,
  Menu
} from 'lucide-react';

import apiService from '../form-table/apiService'; // ✅ Correctly import the API instance
import { 
  exportBeneficiaryData, 
  searchBeneficiaries 
} from '../form-table/apiService'; // ✅ Keep separate calls you want

const Beneficiary = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [beneficiaryData, setBeneficiaryData] = useState({});
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [expandedParticipant, setExpandedParticipant] = useState(null);

  const [selectedFilters, setSelectedFilters] = useState({
    participant_type: 'all',
    form_id: null,
    start_date: '',
    end_date: ''
  });
  const [exporting, setExporting] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);

  useEffect(() => {
    fetchBeneficiaryData();
    fetchStats();
  }, []);

const fetchBeneficiaryData = async () => {
  try {
    const data = await apiService.getBeneficiaryData.call(apiService)
    setBeneficiaries(data);
    setBeneficiaryData(data); // Add this line
    } catch (error) {
      console.error('Error fetching beneficiary data:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const statsData = await apiService.getBeneficiaryStats(); // ✅ Correct usage
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    try {
      const results = await apiService.searchBeneficiaries({
  search: searchQuery,
  participant_type: selectedFilters.participant_type
});
      setSearchResults(results);
    } catch (err) {
      console.error('Error searching:', err);
      setError('Failed to search beneficiaries');
    }
  };

  const handleExport = async (participantType = 'all') => {
    try {
      setExporting(true);
      const exportParams = {
        participant_type: participantType,
        form_id: selectedFilters.form_id,
        start_date: selectedFilters.start_date,
        end_date: selectedFilters.end_date
      };

      const blob = await apiService.exportBeneficiaryData(exportParams);      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `beneficiary_data_${participantType}_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting data:', err);
      setError('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  const getParticipantIcon = (participantName) => {
    switch (participantName.toLowerCase()) {
      case 'households':
        return <Home className="w-4 h-4 sm:w-5 sm:h-5" />;
      case 'groups':
        return <Users className="w-4 h-4 sm:w-5 sm:h-5" />;
      case 'individuals':
        return <User className="w-4 h-4 sm:w-5 sm:h-5" />;
      default:
        return <FileText className="w-4 h-4 sm:w-5 sm:h-5" />;
    }
  };

  const getParticipantColor = (participantName) => {
    const baseClasses = 'border-2 transition-all duration-300 hover:scale-105';

    switch (participantName.toLowerCase()) {
      case 'households':
        return `${baseClasses} bg-blue-500/10 text-blue-600 border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/50`;
      case 'groups':
        return `${baseClasses} bg-blue-600/10 text-blue-700 border-blue-600/30 dark:bg-blue-600/20 dark:text-blue-300 dark:border-blue-600/50`;
      case 'individuals':
        return `${baseClasses} bg-blue-700/10 text-blue-800 border-blue-700/30 dark:bg-blue-700/20 dark:text-blue-200 dark:border-blue-700/50`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600`;
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
  };

  const toggleParticipantExpansion = (participantName) => {
    setExpandedParticipant(
      expandedParticipant === participantName ? null : participantName
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white dark:bg-black px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-600 dark:text-gray-400">Loading beneficiary data...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white dark:bg-black px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <AlertCircle className="w-8 h-8 mx-auto mb-4 text-red-500" />
          <p className="text-red-500 mb-4">{error}</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchBeneficiaryData}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            Retry
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-6 bg-white dark:bg-black text-black dark:text-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 sm:mb-8"
        >
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2 text-black dark:text-white">
            Beneficiary Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            Manage and view all beneficiary data organized by participant type
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8"
        >
          {[
            { icon: Users, label: 'Total Participants', value: stats.total_participants || 0, color: 'blue' },
            { icon: FileText, label: 'Total Forms', value: stats.total_forms || 0, color: 'blue' },
            { icon: BarChart3, label: 'Total Submissions', value: stats.total_submissions || 0, color: 'blue' },
            { icon: Eye, label: 'Active Forms', value: stats.active_forms || 0, color: 'blue' }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="rounded-lg shadow-sm p-3 sm:p-4 lg:p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 transition-all duration-200"
            >
              <div className="flex items-center">
                <stat.icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-blue-500 mr-2 sm:mr-3" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">{stat.label}</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-semibold text-black dark:text-white">
                    {stat.value}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Search and Filters */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-lg shadow-sm p-4 sm:p-6 mb-6 sm:mb-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
        >
          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search forms, submissions, or data..."
                className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm sm:text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          {/* Mobile Filter Toggle */}
          <div className="flex items-center justify-between mb-4 sm:hidden">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFiltersVisible(!filtersVisible)}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center gap-2 transition-colors duration-200"
            >
              <Filter className="w-4 h-4" />
              <span className="text-sm">Filters</span>
            </motion.button>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSearch}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors duration-200"
              >
                <Search className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleExport('all')}
                disabled={exporting}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 transition-colors duration-200"
              >
                {exporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
              </motion.button>
            </div>
          </div>

          {/* Filters */}
          <div className={`${filtersVisible ? 'block' : 'hidden'} sm:block`}>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors duration-200 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-black dark:text-white text-sm sm:text-base"
                  value={selectedFilters.participant_type}
                  onChange={(e) => setSelectedFilters({...selectedFilters, participant_type: e.target.value})}
                >
               <option value="all">All Participants</option>
{beneficiaries && Object.keys(beneficiaries).map((participantName) => (
  <option key={participantName} value={participantName}>
    {participantName}
  </option>
))}
                </select>
                <input
                  type="date"
                  className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors duration-200 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-black dark:text-white text-sm sm:text-base"
                  value={selectedFilters.start_date}
                  onChange={(e) => setSelectedFilters({...selectedFilters, start_date: e.target.value})}
                />
                <input
                  type="date"
                  className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 transition-colors duration-200 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-black dark:text-white text-sm sm:text-base"
                  value={selectedFilters.end_date}
                  onChange={(e) => setSelectedFilters({...selectedFilters, end_date: e.target.value})}
                />
              </div>
              <div className="hidden sm:flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSearch}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors duration-200"
                >
                  <Search className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleExport('all')}
                  disabled={exporting}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 transition-colors duration-200"
                >
                  {exporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                </motion.button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {searchResults && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-black dark:text-white text-sm sm:text-base">Search Results</h3>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={clearSearch}
                    className="text-blue-500 hover:text-blue-600 transition-colors duration-200"
                  >
                    <X className="w-4 h-4" />
                  </motion.button>
                </div>
                <div className="space-y-2">
                  {searchResults.forms?.map((form) => (
                    <motion.div
                      key={form.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded border bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                    >
                      <p className="font-medium text-black dark:text-white text-sm sm:text-base">{form.title}</p>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{form.participant_name}</p>
                    </motion.div>
                  ))}
                  {searchResults.submissions?.map((submission) => (
                    <motion.div
                      key={submission.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded border bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                    >
                      <p className="font-medium text-black dark:text-white text-sm sm:text-base">{submission.form_title}</p>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{submission.participant_name}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Participant Data */}
        <div className="space-y-4 sm:space-y-6">
{beneficiaries && Object.entries(beneficiaries).map(([participantName, participantData], index) => (            <motion.div
              key={participantName}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="rounded-lg shadow-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 overflow-hidden"
            >
              <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      className={`p-2 sm:p-3 rounded-lg flex-shrink-0 ${getParticipantColor(participantName)}`}
                    >
                      {getParticipantIcon(participantName)}
                    </motion.div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg sm:text-xl font-semibold text-black dark:text-white truncate">
                        {participantName}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                        {participantData.forms?.length || 0} forms • {participantData.total_submissions || 0} submissions
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleExport(participantName)}
                      disabled={exporting}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 transition-colors duration-200"
                    >
                      {exporting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="w-4 h-4" />
                      )}
                      <span className="hidden sm:inline">Export</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleParticipantExpansion(participantName)}
                      className="px-3 py-2 rounded-lg flex items-center gap-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      {expandedParticipant === participantName ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {expandedParticipant === participantName && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-4 sm:p-6"
                  >
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                      {participantData.forms?.map((form, formIndex) => (
                        <motion.div
                          key={form.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: formIndex * 0.1 }}
                          className="border rounded-lg p-4 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-black dark:text-white text-sm sm:text-base truncate pr-2">{form.title}</h3>
                            <motion.span 
                              whileHover={{ scale: 1.1 }}
                              className="px-2 py-1 bg-blue-600 text-white rounded text-xs sm:text-sm flex-shrink-0"
                            >
                              {form.submission_count} submissions
                            </motion.span>
                          </div>
                          <p className="text-xs sm:text-sm mb-3 text-gray-600 dark:text-gray-400 line-clamp-2">{form.description}</p>
                          
                          <div className="space-y-2">
                            <p className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Form Fields:</p>
                            <div className="flex flex-wrap gap-1 sm:gap-2">
                              {form.fields?.map((field) => (
                                <motion.span
                                  key={field.id}
                                  whileHover={{ scale: 1.05 }}
                                  className={`px-2 py-1 rounded text-xs transition-colors duration-200 ${
                                    field.is_required 
                                      ? 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-700' 
                                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                                  }`}
                                >
                                  {field.label}
                                  {field.is_required && ' *'}
                                </motion.span>
                              ))}
                            </div>
                          </div>
                          
                          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 dark:text-gray-400 gap-1">
                            <span>Status: {form.is_active ? 'Active' : 'Inactive'}</span>
                            <span>Updated: {new Date(form.updated_at).toLocaleDateString()}</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Recent Activity */}
        {stats.recent_activity && stats.recent_activity.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-6 sm:mt-8 rounded-lg shadow-sm p-4 sm:p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
          >
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-black dark:text-white">Recent Activity</h2>
            <div className="space-y-3">
              {stats.recent_activity.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 transition-all duration-200"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-black dark:text-white text-sm sm:text-base truncate">{activity.form_title}</p>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">{activity.participant_name}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      {new Date(activity.submitted_at).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Beneficiary;