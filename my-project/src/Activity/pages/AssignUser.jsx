import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusCircle, Download, Edit3, User, MapPin, Briefcase,ArrowLeftSquare } from 'lucide-react';
import ApiService from '../../services/apiService';
import * as XLSX from 'xlsx';

const AssignUser = () => {
  const { projectId, indicatorId } = useParams();
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState([]);
  const [indicatorName, setIndicatorName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const organizationLevelLabels = {
  state: 'State',
  district: 'District',
  block: 'Block',
  gram_panchayat: 'Gram Panchayat',
  village: 'Village',
};

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!indicatorId) throw new Error('Indicator ID missing in URL');

        const data = await ApiService.request(`/indicators/${indicatorId}/assignments/`);
        setAssignments(data);

        const indicator = await ApiService.getIndicatorById(indicatorId);
        setIndicatorName(indicator?.name || 'Indicator');
      } catch (err) {
        setError(err.message || 'Failed to load assignments');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [indicatorId]);

  const handleEdit = (assignmentId) => {
    navigate(`/extra-details/${assignmentId}`);
  };

  const handleAddUser = () => {
    navigate(`/project/${projectId}/indicator/${indicatorId}/userform`);
  };

  const exportToExcel = () => {
    const data = assignments.map(a => ({
      'User ID': a.user_username || a.user || '',
      'Role': a.indicator_name || '',
      'Location': a.organization_level_name || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Assignments');
    XLSX.writeFile(workbook, 'assignments.xlsx');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300 text-lg">Loading assignments...</p>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-center min-h-screen"
      >
        <div className="bg-white dark:bg-gray-900 p-8 rounded-lg shadow-lg border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400 text-lg font-medium">Error: {error}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-6 max-w-7xl mx-auto space-y-6"
    >
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Briefcase className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                User Location Assignments
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">
                Indicator: <span className="font-semibold text-blue-600 dark:text-blue-400">{indicatorName}</span>
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddUser}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
            >
              <PlusCircle size={20} />
              Add User
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={exportToExcel}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
            >
              <Download size={20} />
              Export
            </motion.button>
            <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(`/project/${projectId}/indicator`)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                      >
                <ArrowLeftSquare size={20} />
                Go to Indicator
              </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Table Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-r border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <User size={16} />
                    User ID
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-r border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} />
                    Organization
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider border-r border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    Location
                  </div>
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
              {assignments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center space-y-3"
                    >
                      <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                        No assignments found
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-sm">
                        Click "Add User" to create your first assignment
                      </p>
                    </motion.div>
                  </td>
                </tr>
              ) : (
                assignments.map((assignment, index) => (
                  <motion.tr
                    key={assignment.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className={`
                      ${index % 2 === 0 
                        ? 'bg-white dark:bg-gray-900' 
                        : 'bg-gray-50 dark:bg-gray-800'
                      }
                      hover:bg-blue-50 dark:hover:bg-blue-900/20 
                      transition-all duration-200 
                      cursor-pointer
                      border-b border-gray-200 dark:border-gray-700
                    `}
                  >
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                          <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {assignment.user_username || assignment.user || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200 dark:border-gray-700">
                      <span className="text-gray-700 dark:text-gray-300">
{organizationLevelLabels[assignment.organization_level] || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap border-r border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300">
{organizationLevelLabels[assignment.organization_level] || 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEdit(assignment.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg font-medium"
                      >
                        <Edit3 size={16} />
                        Edit
                      </motion.button>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {assignments.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Showing <span className="font-medium">{assignments.length}</span> assignment{assignments.length !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                Active assignments
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default AssignUser;