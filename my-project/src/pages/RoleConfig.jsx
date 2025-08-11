// RoleManager.js
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../services/apiService';
import { useNavigate } from 'react-router-dom';
import { Settings, Users, Shield, Edit, Trash2, Plus, Check, X, ChevronDown, UserCheck, Eye, Crown, Zap, Lock, Sparkles } from 'lucide-react';

const RoleConfig = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [newRole, setNewRole] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [editingRoleName, setEditingRoleName] = useState('');
  const [editingPermissions, setEditingPermissions] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [editDropdownOpen, setEditDropdownOpen] = useState(false);
  const [expandedRole, setExpandedRole] = useState(null);
  const navigate = useNavigate();
  const [newRoleDescription, setNewRoleDescription] = useState('');
  const [editingRoleDescription, setEditingRoleDescription] = useState('');
  const dropdownRef = useRef();

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  const fetchRoles = async () => {
    try {
      const data = await apiService.fetchRoles(); 
      setRoles(data);
    } catch (error) {
      console.error('Error fetching roles:', error.message);
    }
  };

  const fetchPermissions = async () => {
    try {
      const data = await apiService.fetchAllPermissions();
      setPermissions(data);
    } catch (error) {
      console.error('Error fetching permissions:', error.message);
    }
  };

  const handleAddRole = async (e) => {
    e.preventDefault();
    if (!newRole.trim()) return;
    
    setLoading(true);
    try {
      await apiService.createRole({
        name: newRole,
        description: newRoleDescription,
        permissions: selectedPermissions,
      });
      setNewRole('');
      setNewRoleDescription('');
      setSelectedPermissions([]);
      setDropdownOpen(false);
      fetchRoles();
    } catch (error) {
      console.error('Error adding role:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this role?')) return;
    try {
      await apiService.deleteRole(id);
      fetchRoles();
    } catch (error) {
      console.error('Error deleting role:', error.message);
    }
  };

  const handleEditClick = (role) => {
    setEditingRoleId(role.id);
    setEditingRoleName(role.name);
    setEditingRoleDescription(role.description || '');
    const permissionIds = role.permissions ? 
      role.permissions.map(perm => typeof perm === 'object' ? perm.id : perm) : [];
    setEditingPermissions(permissionIds);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.updateRole(editingRoleId, {
        name: editingRoleName,
        description: editingRoleDescription,
        permissions: editingPermissions,
      });
      setEditingRoleId(null);
      setEditingRoleName('');
      setEditingRoleDescription('');
      setEditingPermissions([]);
      setEditDropdownOpen(false);
      fetchRoles();
    } catch (error) {
      console.error('Error updating role:', error.message);
    }
  };

  const togglePermission = (permId, editing = false) => {
    const state = editing ? editingPermissions : selectedPermissions;
    const setter = editing ? setEditingPermissions : setSelectedPermissions;
    setter(
      state.includes(permId)
        ? state.filter((id) => id !== permId)
        : [...state, permId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50 dark:from-gray-900 dark:via-blue-900/10 dark:to-indigo-900/20 p-4">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-sm bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-8 mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Crown className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-2 h-2 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent">
                  Role Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Create and manage user roles with advanced permissions
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <div className="px-4 py-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full border border-blue-200/50 dark:border-blue-700/50">
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  {roles.length} Total Roles
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Navigation Buttons */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-wrap gap-4 mb-8"
        >
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/permissions/list')}
            className="group flex items-center space-x-3 px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-gray-600/50 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <Shield className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium">Permission List</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/permissions/user-manager')}
            className="group flex items-center space-x-3 px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-gray-600/50 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <UserCheck className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium">User Permission Manager</span>
          </motion.button>
        </motion.div>

        {/* Add Role Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-sm bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-8 mb-8"
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg">
              <Plus className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Create New Role
            </h3>
          </div>

          <form onSubmit={handleAddRole} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Role Name *
                </label>
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g., Content Manager"
                  className="w-full px-4 py-3 bg-white/50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 backdrop-blur-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <textarea
                  value={newRoleDescription}
                  onChange={(e) => setNewRoleDescription(e.target.value)}
                  placeholder="Brief description of role responsibilities"
                  rows="3"
                  className="w-full px-4 py-3 bg-white/50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 backdrop-blur-sm resize-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Permissions
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full px-4 py-3 bg-white/50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl text-left flex items-center justify-between hover:bg-white/70 dark:hover:bg-gray-700/70 transition-all duration-200 backdrop-blur-sm group"
                >
                  <span className="text-gray-700 dark:text-gray-300">
                    {selectedPermissions.length > 0
                      ? `${selectedPermissions.length} permissions selected`
                      : 'Select permissions for this role'}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform duration-200 group-hover:text-blue-500 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute z-20 mt-2 w-full max-h-64 overflow-auto bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-600/50 rounded-xl shadow-2xl"
                    >
                      {permissions.map((perm) => (
                        <motion.label
                          key={perm.id}
                          whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                          className="flex items-center px-4 py-3 text-sm cursor-pointer border-b border-gray-100/50 dark:border-gray-700/50 last:border-b-0"
                        >
                          <div className="relative">
                            <input
                              type="checkbox"
                              className="w-4 h-4 text-blue-600 bg-white border-2 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 transition-all"
                              checked={selectedPermissions.includes(perm.id)}
                              onChange={() => togglePermission(perm.id)}
                            />
                            {selectedPermissions.includes(perm.id) && (
                              <Check className="w-3 h-3 text-white absolute top-0.5 left-0.5 pointer-events-none" />
                            )}
                          </div>
                          <div className="ml-3 flex-1">
                            <div className="font-medium text-gray-800 dark:text-gray-200">{perm.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              <Lock className="w-3 h-3 inline mr-1" />
                              {perm.app_label}
                            </div>
                          </div>
                        </motion.label>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <Plus className="w-5 h-5" />
              )}
              <span>{loading ? 'Creating Role...' : 'Create Role'}</span>
            </motion.button>
          </form>
        </motion.div>

        {/* Roles List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-sm bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                <Users className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                Existing Roles
              </h3>
            </div>
            <div className="px-4 py-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full border border-indigo-200/50 dark:border-indigo-700/50">
              <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {roles.length} roles configured
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {roles.map((role) => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  whileHover={{ y: -2 }}
                  className="group p-6 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-700/80 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  {editingRoleId === role.id ? (
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Role Name
                          </label>
                          <input
                            type="text"
                            value={editingRoleName}
                            onChange={(e) => setEditingRoleName(e.target.value)}
                            className="w-full px-4 py-3 bg-white/50 dark:bg-gray-600/50 border border-gray-200 dark:border-gray-500 rounded-xl dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Description
                          </label>
                          <textarea
                            value={editingRoleDescription}
                            onChange={(e) => setEditingRoleDescription(e.target.value)}
                            placeholder="Role description"
                            rows="3"
                            className="w-full px-4 py-3 bg-white/50 dark:bg-gray-600/50 border border-gray-200 dark:border-gray-500 rounded-xl dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 resize-none"
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                          Permissions
                        </label>
                        <button
                          type="button"
                          onClick={() => setEditDropdownOpen(!editDropdownOpen)}
                          className="w-full px-4 py-3 bg-white/50 dark:bg-gray-600/50 border border-gray-200 dark:border-gray-500 rounded-xl text-left flex items-center justify-between hover:bg-white/70 dark:hover:bg-gray-600/70 transition-all duration-200"
                        >
                          <span className="text-gray-700 dark:text-gray-300">
                            {editingPermissions.length > 0
                              ? `${editingPermissions.length} permissions selected`
                              : 'Edit permissions'}
                          </span>
                          <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${editDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence>
                          {editDropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -10, scale: 0.95 }}
                              className="absolute z-20 mt-2 w-full max-h-48 overflow-auto bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-gray-200/50 dark:border-gray-600/50 rounded-xl shadow-2xl"
                            >
                              {permissions.map((perm) => (
                                <motion.label
                                  key={perm.id}
                                  whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                                  className="flex items-center px-4 py-3 text-sm cursor-pointer border-b border-gray-100/50 dark:border-gray-700/50 last:border-b-0"
                                >
                                  <div className="relative">
                                    <input
                                      type="checkbox"
                                      className="w-4 h-4 text-blue-600 bg-white border-2 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                      checked={editingPermissions.includes(perm.id)}
                                      onChange={() => togglePermission(perm.id, true)}
                                    />
                                    {editingPermissions.includes(perm.id) && (
                                      <Check className="w-3 h-3 text-white absolute top-0.5 left-0.5 pointer-events-none" />
                                    )}
                                  </div>
                                  <div className="ml-3 flex-1">
                                    <div className="font-medium text-gray-800 dark:text-gray-200">{perm.name}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                      <Lock className="w-3 h-3 inline mr-1" />
                                      {perm.app_label}
                                    </div>
                                  </div>
                                </motion.label>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="flex gap-3 pt-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="submit"
                          className="flex items-center justify-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border border-green-400 rounded-xl transition-all duration-200 shadow-lg"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Save Changes
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          type="button"
                          onClick={() => {
                            setEditingRoleId(null);
                            setEditingRoleDescription('');
                            setEditDropdownOpen(false);
                          }}
                          className="flex items-center justify-center px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-500 rounded-xl transition-all duration-200"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </motion.button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-3">
                          <h4 className="text-xl font-bold text-gray-800 dark:text-white">
                            {role.name}
                          </h4>
                          <div className="flex items-center space-x-2">
                            <div className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 text-blue-700 dark:text-blue-300 rounded-full text-xs font-semibold flex items-center space-x-1">
                              <Zap className="w-3 h-3" />
                              <span>{Array.isArray(role.permissions) ? role.permissions.length : 0} permissions</span>
                            </div>
                          </div>
                        </div>
                        
                        {role.description && (
                          <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm leading-relaxed">
                            {role.description}
                          </p>
                        )}
                        
                        {Array.isArray(role.permissions) && role.permissions.length > 0 ? (
                          <div className="space-y-3">
                            <div className="flex flex-wrap gap-2">
                              {role.permissions.slice(0, 4).map((perm, index) => (
                                <motion.span
                                  key={index}
                                  whileHover={{ scale: 1.05 }}
                                  className="px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-600 dark:to-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium border border-gray-200/50 dark:border-gray-500/50 shadow-sm"
                                >
                                  <Lock className="w-3 h-3 inline mr-1 opacity-60" />
                                  {perm.name}
                                </motion.span>
                              ))}
                              {role.permissions.length > 4 && (
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => setExpandedRole(expandedRole === role.id ? null : role.id)}
                                  className="px-3 py-1.5 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 text-indigo-700 dark:text-indigo-300 rounded-lg text-xs font-medium hover:from-indigo-200 hover:to-purple-200 dark:hover:from-indigo-800/50 dark:hover:to-purple-800/50 transition-all duration-200 flex items-center space-x-1 border border-indigo-200/50 dark:border-indigo-700/50"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>+{role.permissions.length - 4} more</span>
                                </motion.button>
                              )}
                            </div>
                            
                            <AnimatePresence>
                              {expandedRole === role.id && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="flex flex-wrap gap-2 pt-3 border-t border-gray-200/50 dark:border-gray-600/50"
                                >
                                  {role.permissions.slice(4).map((perm, index) => (
                                    <motion.span
                                      key={index + 4}
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      transition={{ delay: index * 0.05 }}
                                      className="px-3 py-1.5 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-600 dark:to-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium border border-gray-200/50 dark:border-gray-500/50 shadow-sm"
                                    >
                                      <Lock className="w-3 h-3 inline mr-1 opacity-60" />
                                      {perm.name}
                                    </motion.span>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 text-gray-400 dark:text-gray-500 italic">
                            <Lock className="w-4 h-4 opacity-50" />
                            <span className="text-sm">No permissions assigned</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2 ml-6">
                        <motion.button
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleEditClick(role)}
                          className="group flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500/10 to-purple-500/10 hover:from-blue-500/20 hover:to-purple-500/20 text-blue-600 dark:text-blue-400 border border-blue-300/50 dark:border-blue-600/50 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
                          title="Edit Role"
                        >
                          <Edit className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDelete(role.id)}
                          className="group flex items-center justify-center w-10 h-10 bg-gradient-to-r from-red-500/10 to-pink-500/10 hover:from-red-500/20 hover:to-pink-500/20 text-red-600 dark:text-red-400 border border-red-300/50 dark:border-red-600/50 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
                          title="Delete Role"
                        >
                          <Trash2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        </motion.button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {roles.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="relative mx-auto mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-2xl mx-auto flex items-center justify-center shadow-lg">
                  <Users className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-600 dark:text-gray-400 mb-2">No Roles Found</h3>
              <p className="text-gray-500 dark:text-gray-500 max-w-md mx-auto leading-relaxed">
                Get started by creating your first role. Define permissions and assign them to users to manage access control.
              </p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-6"
              >
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full border border-blue-200/50 dark:border-blue-700/50">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-700 dark:text-blue-300 font-medium">Start by adding a role above</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default RoleConfig;