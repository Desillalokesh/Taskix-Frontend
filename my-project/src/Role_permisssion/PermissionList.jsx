import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Save, ArrowLeft, Shield, Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/apiService';
const PermissionList = () => {
  const [permissions, setPermissions] = useState([]);
  const [labels, setLabels] = useState({});
  const [editing, setEditing] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = apiService.getToken();

  useEffect(() => {
   apiService.fetchAllPermissions()
  .then(data => {
    setPermissions(data);
    const stored = localStorage.getItem('permissionLabels');
    setLabels(stored ? JSON.parse(stored) : {});
    setLoading(false);
  })
  .catch(err => {
    setError(err.message);
    setLoading(false);
  });
  }, []);

  const handleLabelChange = (id, value) => {
    setLabels(prev => ({ ...prev, [id]: value }));
  };

  const handleSave = (id) => {
    const updated = { ...labels };
    localStorage.setItem('permissionLabels', JSON.stringify(updated));
    setEditing(prev => ({ ...prev, [id]: false }));
  };

  const handleEditToggle = (id) => {
    setEditing(prev => ({ ...prev, [id]: true }));
  };

  const handleNavigation = () => {
  navigate('/config/role');
};


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300 font-medium">Loading permissions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-red-200 dark:border-red-800">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Error</h3>
          <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div
        className="container mx-auto px-6 py-8 max-w-7xl opacity-0 translate-y-5 animate-fade-in"
        style={{
          animation: 'fadeIn 0.6s ease-out forwards'
        }}
      >
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Permission Management</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Manage system permissions and custom labels</p>
            </div>
          </div>
          
          <button
            onClick={handleNavigation}
            className="flex items-center px-6 py-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200 dark:border-gray-600"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="font-medium">Back to Role Config</span>
          </button>
        </div>

        {/* Stats Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{permissions.length}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Permissions</p>
                </div>
              </div>
              <div className="h-10 w-px bg-gray-200 dark:bg-gray-600"></div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <Pencil className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{Object.keys(labels).length}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Custom Labels</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Permission Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {permissions.map((perm, index) => {
            const hasLabel = !!labels[perm.id];
            const isEditing = editing[perm.id];

            return (
              <div
                key={perm.id}
                className="bg-white dark:bg-gray-800 rounded- shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md dark:hover:shadow-lg transition-all duration-300 overflow-hidden hover:-translate-y-1"
                style={{
                  animation: `slideUp 0.5s ease-out ${index * 0.1}s forwards`,
                  opacity: 0,
                  transform: 'translateY(20px)'
                }}
              >
                {/* Card Header */}
                <div className="bg-gradient-to-r from-[#1e3c72] via-[#2a5298] to-[#1e3c72] dark:from-[#0f2027] dark:via-[#203a43] dark:to-[#2c5364] px-6 py-4 shadow-lg rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-white/20 dark:bg-white/30 rounded-lg flex items-center justify-center">
                        <Shield className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white truncate">{perm.name}</h3>
                        <p className="text-blue-100 dark:text-blue-200 text-sm">{perm.content_type__model}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  {/* Permission Details */}
                  <div className="mb-6">
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium">
                      <code className="text-xs">{perm.codename}</code>
                    </div>
                  </div>

                  {/* Custom Label Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Custom Label</label>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        hasLabel 
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                      }`}>
                        {hasLabel ? 'Labeled' : 'No Label'}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={labels[perm.id] || ''}
                        onChange={(e) => handleLabelChange(perm.id, e.target.value)}
                        placeholder={isEditing ? "Enter custom label..." : "No custom label set"}
                        className={`flex-1 px-4 py-3 rounded-xl border transition-all duration-200 ${
                          isEditing 
                            ? 'border-blue-300 dark:border-blue-600 bg-blue-50 dark:bg-blue-900/20 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800' 
                            : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 cursor-not-allowed'
                        } text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none`}
                        disabled={!isEditing}
                      />

                      {isEditing ? (
                        <button
                          onClick={() => handleSave(perm.id)}
                          className="flex items-center justify-center w-12 h-12 bg-green-600 dark:bg-green-500 hover:bg-green-700 dark:hover:bg-green-600 text-white rounded-xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
                          title="Save Label"
                        >
                          <Save className="w-5 h-5" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleEditToggle(perm.id)}
                          className="flex items-center justify-center w-12 h-12 bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-xl transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
                          title={hasLabel ? 'Edit Label' : 'Add Label'}
                        >
                          {hasLabel ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {permissions.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-12 h-12 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Permissions Found</h3>
            <p className="text-gray-500 dark:text-gray-400">There are no permissions available to display.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionList;

// Add these keyframes for animations
const styles = `
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}