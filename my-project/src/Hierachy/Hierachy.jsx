import React, { useState, useEffect, forwardRef } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, GripVertical, X, Plus, Loader2 } from 'lucide-react';
import apiService from '../services/apiService';

const DraggableRoleItem = forwardRef(({ role, from, onRemove, isDragging }, ref) => (
  <motion.div
    ref={ref}
    whileHover={{ scale: 1.02, y: -2 }}
    whileTap={{ scale: 0.98 }}
    className={`group relative flex items-center justify-between px-4 py-3 mb-3 rounded-xl shadow-sm border transition-all duration-300 cursor-move ${
      isDragging 
        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-600 shadow-lg' 
        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md'
    }`}
  >
    <div className="flex items-center gap-3">
      <GripVertical 
        size={16} 
        className={`transition-colors ${
          isDragging 
            ? 'text-blue-500 dark:text-blue-400' 
            : 'text-gray-400 dark:text-gray-500 group-hover:text-blue-500 dark:group-hover:text-blue-400'
        }`} 
      />
      <span className="font-medium text-gray-900 dark:text-gray-100">{role.name}</span>
    </div>
    {from === 'assigned' && (
      <button
        onClick={() => onRemove(role.id)}
        className="p-1 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 opacity-0 group-hover:opacity-100"
        title="Remove role"
      >
        <X size={16} />
      </button>
    )}
  </motion.div>
));

const RoleItem = ({ role, from, onRemove }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'ROLE',
    item: { ...role, from },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return <DraggableRoleItem ref={drag} role={role} from={from} onRemove={onRemove} isDragging={isDragging} />;
};

const RoleDropZone = ({ title, roles, onDrop, onRemove, from }) => {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: 'ROLE',
    drop: (item) => {
      if (item.from !== from) onDrop(item, from);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  const isActive = isOver && canDrop;

  return (
    <motion.div
      ref={drop}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`flex-1 min-h-[300px] p-6 rounded-2xl border-2 transition-all duration-300 ${
        isActive
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10 shadow-lg'
          : 'border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 hover:border-blue-300 dark:hover:border-blue-600'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          {from === 'available' && <Plus size={20} className="text-blue-500" />}
          {title}
        </h4>
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded-full">
          {roles.length}
        </span>
      </div>
      
      <div className="space-y-2">
        {roles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-3">
              <Plus size={20} className="text-gray-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              {from === 'available' ? 'All roles assigned' : 'Drag roles here'}
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              {from === 'available' ? 'Remove roles from assigned to see them here' : 'Drop roles from available section'}
            </p>
          </div>
        ) : (
          roles.map((role) => (
            <RoleItem key={role.id} role={role} from={from} onRemove={onRemove} />
          ))
        )}
      </div>
    </motion.div>
  );
};

const Hierarchy = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    organization_level: '',
    parent_field: '',
    order: 0,
    status: 'active',
  });

  const [availableRoles, setAvailableRoles] = useState([]);
  const [assignedRoles, setAssignedRoles] = useState([]);
  const [orgLevels, setOrgLevels] = useState([]);
  const [parentLevels, setParentLevels] = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setInitialLoading(true);
        setError('');

        // Load all required data in parallel
        const [rolesData, orgLevelsData, parentLevelsData] = await Promise.all([
          apiService.fetchRoles().catch(err => {
            console.error('Error fetching roles:', err);
            return [];
          }),
          apiService.fetchOrganizationLevels().catch(err => {
            console.error('Error fetching organization levels:', err);
            return [];
          }),
          apiService.fetchParentLevels().catch(err => {
            console.error('Error fetching parent levels:', err);
            return [];
          })
        ]);

        setAvailableRoles(rolesData || []);
        setOrgLevels(orgLevelsData || []);
        setParentLevels(parentLevelsData || []);

        // Load existing hierarchy data if editing
        if (isEdit) {
          try {
            const hierarchyData = await apiService.getHierarchyWithRoles(id);
            
            setFormData({
              name: hierarchyData.name || '',
              organization_level: hierarchyData.organization_level || '',
              parent_field: hierarchyData.parent_field || '',
              order: hierarchyData.order || 0,
              status: hierarchyData.status || 'active',
            });

            // Set assigned roles and remove them from available roles
            const assignedRolesList = hierarchyData.hierarchy_roles?.map(hr => ({
              id: hr.role,
              name: hr.role_name,
            })) || [];
            
            setAssignedRoles(assignedRolesList);
            
            // Remove assigned roles from available roles
            const assignedRoleIds = assignedRolesList.map(r => r.id);
            setAvailableRoles(prev => prev.filter(role => !assignedRoleIds.includes(role.id)));
          } catch (err) {
            console.error('Error loading hierarchy data:', err);
            setError('Failed to load hierarchy data. Please try again.');
          }
        }
      } catch (err) {
        console.error('Error loading initial data:', err);
        setError('Failed to load initial data. Please check your connection and try again.');
      } finally {
        setInitialLoading(false);
      }
    };

    loadInitialData();
  }, [id, isEdit]);

  const handleDrop = (item, to) => {
    if (to === 'assigned') {
      setAssignedRoles((prev) => [...prev, item]);
      setAvailableRoles((prev) => prev.filter((r) => r.id !== item.id));
    } else {
      setAvailableRoles((prev) => [...prev, item]);
      setAssignedRoles((prev) => prev.filter((r) => r.id !== item.id));
    }
  };

  const handleRemove = (roleId) => {
    const removed = assignedRoles.find((r) => r.id === roleId);
    if (removed) {
      setAssignedRoles((prev) => prev.filter((r) => r.id !== roleId));
      setAvailableRoles((prev) => [...prev, removed]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');

    try {
      // Validate required fields
      if (!formData.name.trim()) {
        throw new Error('Hierarchy name is required');
      }
      if (!formData.organization_level) {
        throw new Error('Organization level is required');
      }
      if (!formData.parent_field) {
        throw new Error('Parent field is required');
      }

      const payload = {
        ...formData,
        name: formData.name.trim(),
        roles: assignedRoles.map((r) => ({ id: r.id })),
      };

      let result;
      if (isEdit) {
        result = await apiService.updateHierarchyWithRoles(id, payload);
        setSuccess('Hierarchy updated successfully');
        // Navigate back to hierarchy list after successful update
        setTimeout(() => navigate('/config/hierarchy'), 1500);
      } else {
        result = await apiService.createHierarchyWithRoles(payload);
        setSuccess('Hierarchy created successfully');
        // Reset form for new hierarchy
        setFormData({ 
          name: '', 
          organization_level: '', 
          parent_field: '', 
          order: 0, 
          status: 'active' 
        });
        setAssignedRoles([]);
        // Reload available roles
        try {
          const rolesData = await apiService.fetchRoles();
          setAvailableRoles(rolesData || []);
        } catch (err) {
          console.error('Error reloading roles:', err);
        }
      }
    } catch (err) {
      console.error('Error saving hierarchy:', err);
      setError(err.message || 'Failed to save hierarchy. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'order' ? parseInt(value) || 0 : value
    }));
  };

  const handleGoBack = () => {
    navigate('/config/hierarchy');
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading hierarchy data...</p>
        </div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={handleGoBack}
              className="mb-6 inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-all duration-200 hover:scale-105"
              title="Back to Hierarchy List"
            >
              <ArrowLeft size={24} />
              <span className="font-medium">Back to Hierarchy</span>
            </button>

            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                {isEdit ? 'Edit Organization Hierarchy' : 'Create Organization Hierarchy'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {isEdit ? 'Update the hierarchy configuration and role assignments' : 'Set up a new organizational hierarchy with role assignments'}
              </p>
            </motion.div>
          </div>

          {/* Alerts */}
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400"
            >
              <div className="flex items-center gap-2">
                <X size={16} />
                <span>{error}</span>
              </div>
            </motion.div>
          )}
          {success && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-700 dark:text-green-400"
            >
              <div className="flex items-center gap-2">
                <span>✓</span>
                <span>{success}</span>
              </div>
            </motion.div>
          )}

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Hierarchy Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter hierarchy name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Order
                    </label>
                    <input
                      type="number"
                      name="order"
                      placeholder="Display order"
                      value={formData.order}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Organization Level *
                    </label>
                    <select
                      name="organization_level"
                      value={formData.organization_level}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                    >
                      <option value="">Select Organization Level</option>
                      {orgLevels.map((level) => (
                        <option key={level.id || level.value} value={level.value}>
                          {level.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Parent Field *
                    </label>
                    <select
                      name="parent_field"
                      value={formData.parent_field}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                    >
                      <option value="">Select Parent Field</option>
                      {parentLevels.map((level) => (
                        <option key={level.id || level.value} value={level.value}>
                          {level.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {/* Role Assignment Section */}
                <div className="pt-8">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                    Role Assignment
                  </h3>
                  <div className="flex flex-col lg:flex-row gap-8">
                    <RoleDropZone
                      title="Available Roles"
                      roles={availableRoles}
                      onDrop={handleDrop}
                      from="available"
                    />
                    <RoleDropZone
                      title="Assigned Roles"
                      roles={assignedRoles}
                      onDrop={handleDrop}
                      onRemove={handleRemove}
                      from="assigned"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    className="w-full md:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                    {loading 
                      ? (isEdit ? 'Updating...' : 'Creating...')
                      : (isEdit ? 'Update Hierarchy' : 'Create Hierarchy')
                    }
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </DndProvider>
  );
};

export default Hierarchy;