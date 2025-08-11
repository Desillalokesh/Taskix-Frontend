import React, { useEffect, useState, useCallback } from 'react';
import {
  Edit, Trash2, ToggleLeft, ToggleRight, PlusCircle, RefreshCw
} from 'lucide-react';
import apiService from '../services/apiService';

const HierarchyConfig = () => {
  const [hierarchies, setHierarchies] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  // Clear messages after timeout
  const clearMessages = useCallback(() => {
    const timer = setTimeout(() => {
      setError('');
      setSuccess('');
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const fetchHierarchies = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError('');
    
    try {
      const data = await apiService.fetchHierarchies();
      console.log('Fetched hierarchies:', data);
      
      // Handle different response formats
      let hierarchyArray = [];
      if (Array.isArray(data)) {
        hierarchyArray = data;
      } else if (data && Array.isArray(data.results)) {
        hierarchyArray = data.results;
      } else if (data && Array.isArray(data.data)) {
        hierarchyArray = data.data;
      } else if (data && typeof data === 'object') {
        // If it's a single object, wrap in array
        hierarchyArray = [data];
      }
      
      setHierarchies(hierarchyArray);
      
      if (hierarchyArray.length === 0 && !showLoading) {
        setError('No hierarchies found');
      }
    } catch (err) {
      console.error('Error fetching hierarchies:', err);
      const errorMessage = err.message || 'Failed to fetch hierarchies. Please try again.';
      setError(errorMessage);
      setHierarchies([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      setError('Invalid hierarchy ID');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this hierarchy? This action cannot be undone.')) {
      return;
    }

    setActionLoading(id);
    setSuccess('');
    setError('');
    
    try {
      await apiService.deleteHierarchy(id);
      setSuccess('Hierarchy deleted successfully');
      // Refresh the list
      await fetchHierarchies(false);
      clearMessages();
    } catch (err) {
      console.error('Error deleting hierarchy:', err);
      const errorMessage = err.message || 'Failed to delete hierarchy. Please try again.';
      setError(errorMessage);
      clearMessages();
    } finally {
      setActionLoading(null);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    if (!id) {
      setError('Invalid hierarchy ID');
      return;
    }

    setActionLoading(id);
    setError('');
    
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await apiService.patchHierarchy(id, { status: newStatus });
      
      // Update the local state immediately for better UX
      setHierarchies(prevHierarchies =>
        prevHierarchies.map(hierarchy =>
          hierarchy.id === id
            ? { ...hierarchy, status: newStatus }
            : hierarchy
        )
      );
      
      setSuccess(`Hierarchy status updated to ${newStatus}`);
      clearMessages();
    } catch (err) {
      console.error('Error updating hierarchy status:', err);
      const errorMessage = err.message || 'Failed to update hierarchy status. Please try again.';
      setError(errorMessage);
      clearMessages();
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateHierarchy = () => {
    try {
      // Use React Router navigation if available, otherwise fallback to window.location
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', '/admin/create-hierarchy');
        // Trigger a popstate event to notify React Router
        window.dispatchEvent(new PopStateEvent('popstate'));
      } else {
        window.location.href = '/admin/create-hierarchy';
      }
    } catch (err) {
      console.error('Navigation error:', err);
      window.location.href = '/admin/create-hierarchy';
    }
  };

  const handleEditHierarchy = (id) => {
    if (!id) {
      setError('Invalid hierarchy ID');
      return;
    }

    try {
      // Use React Router navigation if available, otherwise fallback to window.location
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', `/admin/edit-hierarchy/${id}`);
        // Trigger a popstate event to notify React Router
        window.dispatchEvent(new PopStateEvent('popstate'));
      } else {
        window.location.href = `/admin/edit-hierarchy/${id}`;
      }
    } catch (err) {
      console.error('Navigation error:', err);
      window.location.href = `/admin/edit-hierarchy/${id}`;
    }
  };

  const handleRefresh = () => {
    fetchHierarchies(true);
  };

  useEffect(() => {
    fetchHierarchies();
  }, []);

  // Auto-clear messages
  useEffect(() => {
    if (error || success) {
      return clearMessages();
    }
  }, [error, success, clearMessages]);

  const renderStatusBadge = (status, isLoading) => {
    const isActive = status === 'active';
    
    return (
      <div className={`
        inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-all duration-200
        ${isActive 
          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
        }
        ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 cursor-pointer'}
      `}>
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
        ) : (
          <>
            {isActive ? (
              <ToggleRight size={16} className="mr-1" />
            ) : (
              <ToggleLeft size={16} className="mr-1" />
            )}
          </>
        )}
        {isActive ? 'Active' : 'Inactive'}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-black dark:text-white mb-2">
              Organization Hierarchy
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your organization structure and levels
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Refresh"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={handleCreateHierarchy}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95"
              title="Create New Hierarchy"
            >
              <PlusCircle size={20} />
              <span className="hidden sm:inline">Create New</span>
            </button>
          </div>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-red-700 dark:text-red-400 font-medium">{error}</p>
              <button
                onClick={() => setError('')}
                className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                <span className="sr-only">Close</span>
                ×
              </button>
            </div>
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-green-700 dark:text-green-400 font-medium">{success}</p>
              <button
                onClick={() => setSuccess('')}
                className="text-green-500 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
              >
                <span className="sr-only">Close</span>
                ×
              </button>
            </div>
          </div>
        )}
        
        {loading && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="text-blue-700 dark:text-blue-400 font-medium flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Loading hierarchies...</span>
            </div>
          </div>
        )}

        {/* Table Container */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Level
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {hierarchies.length > 0 ? (
                  hierarchies.map((item, index) => (
                    <tr
                      key={item.id || index}
                      className={`
                        transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:shadow-md
                        ${index % 2 === 0 
                          ? 'bg-white dark:bg-gray-900' 
                          : 'bg-gray-50/50 dark:bg-gray-800/50'
                        }
                      `}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {item.name || 'Unnamed Hierarchy'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600 dark:text-gray-300 capitalize">
                          {item.organization_level?.replace(/_/g, ' ') || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleStatus(item.id, item.status)}
                          disabled={actionLoading === item.id}
                          className="transition-all duration-200"
                        >
                          {renderStatusBadge(item.status, actionLoading === item.id)}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleEditHierarchy(item.id)}
                            disabled={actionLoading === item.id}
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-all duration-200 hover:scale-110 p-1 rounded-md hover:bg-blue-50 dark:hover:bg-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Edit Hierarchy"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={actionLoading === item.id}
                            className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-all duration-200 hover:scale-110 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete Hierarchy"
                          >
                            {actionLoading === item.id ? (
                              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                          <PlusCircle size={32} className="text-gray-400 dark:text-gray-600" />
                        </div>
                        <div>
                          <p className="text-gray-500 dark:text-gray-400 font-medium">
                            {loading ? 'Loading hierarchies...' : 'No hierarchies found'}
                          </p>
                          <p className="text-gray-400 dark:text-gray-500 text-sm">
                            {loading ? 'Please wait while we fetch your data' : 'Create your first hierarchy to get started'}
                          </p>
                        </div>
                        {!loading && (
                          <button
                            onClick={handleCreateHierarchy}
                            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            Create Hierarchy
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table Summary */}
        {hierarchies.length > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div>
              Showing {hierarchies.length} {hierarchies.length === 1 ? 'hierarchy' : 'hierarchies'}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Active</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                <span>Inactive</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HierarchyConfig;