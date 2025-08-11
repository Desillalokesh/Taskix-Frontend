import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import apiService from '../services/apiService'
import { useDrag, useDrop } from 'react-dnd'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, Shield, Check, X, AlertCircle } from 'lucide-react'

const ItemTypes = {
  PERMISSION: 'permission',
}

const PermissionItem = ({ permission, isSelected, toggleSelect }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.PERMISSION,
    item: { id: permission.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }))

  return (
    <motion.div
      ref={drag}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`p-3 rounded-lg cursor-pointer border-2 transition-all duration-200 select-none group ${
        isSelected
          ? 'bg-blue-50 dark:bg-blue-900/50 border-blue-500 shadow-lg shadow-blue-500/20'
          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md'
      } ${isDragging ? 'opacity-50 rotate-2' : ''}`}
      onClick={() => toggleSelect(permission.id)}
    >
      <div className="flex items-center justify-between">
        <span className={`font-medium ${isSelected ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-200'}`}>
          {permission.name}
        </span>
        {isSelected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"
          >
            <Check className="w-3 h-3 text-white" />
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

const AssignedPermissionItem = ({ permission, onRemove }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 20 }}
    whileHover={{ scale: 1.02, x: 4 }}
    className="p-3 rounded-lg bg-gradient-to-r from-blue-100 to-blue-50 dark:from-blue-900/50 dark:to-blue-800/30 border border-blue-200 dark:border-blue-700 mb-2 cursor-pointer hover:from-red-100 hover:to-red-50 dark:hover:from-red-900/50 dark:hover:to-red-800/30 hover:border-red-300 dark:hover:border-red-600 transition-all duration-200 group"
    onClick={() => onRemove(permission.id)}
  >
    <div className="flex items-center justify-between">
      <span className="font-medium text-blue-700 dark:text-blue-300 group-hover:text-red-700 dark:group-hover:text-red-300 transition-colors">
        {permission.name}
      </span>
      <X className="w-4 h-4 text-blue-500 group-hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all" />
    </div>
  </motion.div>
)

const ErrorAlert = ({ message, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="mb-4 p-4 bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-700 rounded-lg flex items-center space-x-3"
  >
    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
    <span className="text-red-700 dark:text-red-300 flex-1">{message}</span>
    <button
      onClick={onClose}
      className="text-red-500 hover:text-red-700 dark:hover:text-red-300"
    >
      <X className="w-4 h-4" />
    </button>
  </motion.div>
)

const SuccessAlert = ({ message, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="mb-4 p-4 bg-green-50 dark:bg-green-900/50 border border-green-200 dark:border-green-700 rounded-lg flex items-center space-x-3"
  >
    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
    <span className="text-green-700 dark:text-green-300 flex-1">{message}</span>
    <button
      onClick={onClose}
      className="text-green-500 hover:text-green-700 dark:hover:text-green-300"
    >
      <X className="w-4 h-4" />
    </button>
  </motion.div>
)

const UserPermissionManager = () => {
  const [users, setUsers] = useState([])
  const [permissions, setPermissions] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [assignedPermissions, setAssignedPermissions] = useState([])
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
const validateUserData = (user) => {
  if (!user) return false
  if (!user.id || !user.user_id) {  // Check both UserProfile ID and Django User ID
    console.warn('Invalid user data structure:', user)
    return false
  }
  return true
}

useEffect(() => {
  initializeData()
}, [])
  useEffect(() => {
    initializeData()
  }, [])

  const initializeData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      await Promise.all([
        fetchUsers(),
        fetchPermissions()
      ])
    } catch (err) {
      setError('Failed to initialize data. Please refresh the page.')
      console.error('Initialization error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const data = await apiService.fetchUsers()
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      throw new Error('Failed to fetch users')
    }
  }

const fetchPermissions = async () => {
  try {
    const data = await apiService.fetchAllPermissions()
    setPermissions(data || [])
  } catch (error) {
    console.error('Error fetching permissions:', error)
    throw new Error('Failed to fetch permissions')
  }
}

const fetchUserPermissions = async (userId) => {
  if (!userId) return
  
  setLoading(true)
  setError(null)
  
  try {
    // This API expects the Django User ID, not UserProfile ID
    const data = await apiService.fetchUserPermissions(userId)
    // Backend returns {role_permissions, additional_permissions, all_permissions}
    const additionalPerms = data?.additional_permissions || []
    setAssignedPermissions(additionalPerms.reverse())
  } catch (error) {
    console.error('Error fetching user permissions:', error)
    setError('Failed to fetch user permissions')
    setAssignedPermissions([])
  } finally {
    setLoading(false)
  }
}


const handleUserClick = async (user) => {
  if (!validateUserData(user)) {
    setError('Invalid user data. Please refresh the page.')
    return
  }
  
  setSelectedUser(user)
  setSelectedPermissionIds([])
  // Use user.user_id (Django User ID) for the API call
  await fetchUserPermissions(user.user_id)  // CHANGED: user.id -> user.user_id
}



  const toggleSelect = (id) => {
    if (!id) return
    
    setSelectedPermissionIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const handleDrop = () => {
    try {
      if (!selectedPermissionIds.length) return

      const dropped = permissions.filter((p) => selectedPermissionIds.includes(p.id))
      const unique = dropped.filter(
        (perm) => !assignedPermissions.some((ap) => ap.id === perm.id)
      )
      
      if (unique.length > 0) {
        setAssignedPermissions((prev) => [...unique, ...prev]) // add on top
        setSuccess(`${unique.length} permission(s) added successfully`)
      }
      
      setSelectedPermissionIds([])
    } catch (error) {
      console.error('Error in handleDrop:', error)
      setError('Failed to add permissions')
    }
  }
  const getAvailablePermissions = () => {
  // Filter out permissions that are already assigned
  return permissions.filter(
    perm => !assignedPermissions.some(assigned => assigned.id === perm.id)
  )
}

const handleSave = async () => {
  if (!selectedUser || !selectedUser.user_id) {  // Check for user_id
    setError('Please select a user first')
    return
  }

  setSaving(true)
  setError(null)
  setSuccess(null)

  try {
    const permissionIds = assignedPermissions.map(p => p.id).filter(id => id)
    
    // Use selectedUser.user_id (Django User ID)
    await apiService.updateUserPermissions(selectedUser.user_id, permissionIds)
    
    setSuccess('Permissions saved successfully!')
    
    // Refresh with correct user ID
    await fetchUserPermissions(selectedUser.user_id)
    
  } catch (error) {
    console.error('Error saving permissions:', error)
    setError(error.message || 'Failed to save permissions')
  } finally {
    setSaving(false)
  }
}

  const handleRemoveAssigned = (id) => {
    if (!id) return
    
    try {
      setAssignedPermissions((prev) => prev.filter((perm) => perm.id !== id))
      setSuccess('Permission removed successfully')
    } catch (error) {
      console.error('Error removing permission:', error)
      setError('Failed to remove permission')
    }
  }

  const [, dropRef] = useDrop({
    accept: ItemTypes.PERMISSION,
    drop: handleDrop,
  })

  const clearAlerts = () => {
    setError(null)
    setSuccess(null)
  }

  if (loading && !selectedUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 mb-8"
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 dark:from-blue-400 dark:to-blue-600 bg-clip-text text-transparent">
                  User Permissions Manager
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Manage user permissions and access control
                </p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/config/role')}
              className="p-3 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors shadow-lg"
              title="Back to Roles"
            >
              <ArrowLeft className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </motion.button>
          </div>
        </motion.div>

        {/* Alerts */}
        {error && <ErrorAlert message={error} onClose={clearAlerts} />}
        {success && <SuccessAlert message={success} onClose={clearAlerts} />}

        <div className="grid grid-cols-12 gap-8">
          {/* Users List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="col-span-4"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                  Users ({users.length})
                </h3>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {users.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No users found</p>
                  </div>
                ) : (
                  users.map((user) => (
                    <motion.div
                      key={user.id}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleUserClick(user)}
                      className={`p-4 rounded-xl cursor-pointer transition-all duration-200 border-2 ${
                        selectedUser?.id === user.id
                          ? 'bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/50 dark:to-blue-800/30 border-blue-500 shadow-lg shadow-blue-500/20'
                          : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md'
                      }`}
                    >
                    <div className="font-semibold text-gray-800 dark:text-white">
  {user.first_name} {user.last_name} ({user.username})
</div>
{(user.role || user.designation) && (
  <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
    {user.role && `Role: ${user.role}`}
    {user.role && user.designation && ' | '}
    {user.designation && `${user.designation}`}
  </div>
)}
{user.email && (
  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
    {user.email}
  </div>
)}
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>

          {/* Permission Manager Panel */}
          {selectedUser && selectedUser.user_id && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="col-span-8"
            >
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                    Manage Permissions for{' '}
                    <span className="text-blue-600 dark:text-blue-400">
  {selectedUser.first_name} {selectedUser.last_name} ({selectedUser.username})
</span>
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Drag and drop permissions or click to select and assign
                  </p>
                </div>
                  {/* Role Permissions (Read-only) */}
{selectedUser && selectedUser.role && (
  <div className="mb-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-600">
    <div className="flex items-center space-x-2 mb-2">
      <div className="w-5 h-5 bg-gradient-to-br from-green-500 to-green-600 rounded-md flex items-center justify-center">
        <Shield className="w-3 h-3 text-white" />
      </div>
      <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
        Role-Based Permissions (Read-only)
      </h5>
    </div>
    <div className="text-xs text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600">
      <strong>Inherited from role:</strong> {selectedUser.role}
      <br />
      <span className="text-gray-500 dark:text-gray-500">
        These permissions are automatically granted through the user's role and cannot be modified here.
      </span>
    </div>
  </div>
)}
                <div className="grid grid-cols-2 gap-6">
                  {/* All Permissions */}
                  <div>
                    <h4 className="text-lg font-bold text-gray-700 dark:text-white mb-4 flex items-center">
                      <div className="w-6 h-6 bg-gradient-to-br from-gray-400 to-gray-600 rounded-md flex items-center justify-center mr-2">
                        <Shield className="w-3 h-3 text-white" />
                      </div>
                      Available Permissions ({getAvailablePermissions().length})
                    </h4>
                    <div className="h-80 overflow-y-auto bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 rounded-xl border-2 border-gray-200 dark:border-gray-700 space-y-2">
                      {getAvailablePermissions().length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                          <Shield className="w-12 h-12 mb-2 opacity-50" />
<p className="text-center">
  {permissions.length === 0 ? 'No permissions available' : 'All permissions are already assigned'}
</p>                        </div>
                      ) : (
                        getAvailablePermissions().map((perm) => (
                          <PermissionItem
                            key={perm.id}
                            permission={perm}
                            isSelected={selectedPermissionIds.includes(perm.id)}
                            toggleSelect={toggleSelect}
                          />
                        ))
                      )}
                    </div>
                  </div>

                  {/* Assigned Permissions (Drop Zone) */}
                  <div>
                    <h4 className="text-lg font-bold text-gray-700 dark:text-white mb-4 flex items-center">
                      <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-md flex items-center justify-center mr-2">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      Granted Permissions ({assignedPermissions.length})
                    </h4>
                    <div
                      ref={dropRef}
                      className="h-80 overflow-y-auto bg-gradient-to-b from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 p-4 rounded-xl border-2 border-dashed border-blue-400 dark:border-blue-500 relative"
                    >
                      {loading ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
                          <p className="text-center">Loading permissions...</p>
                        </div>
                      ) : assignedPermissions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                          <Shield className="w-12 h-12 mb-2 opacity-50" />
                          <p className="text-center">
                            No permissions assigned yet.<br />
                            Drag permissions here or click to select.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {assignedPermissions.map((perm, index) => (
                            <AssignedPermissionItem
                              key={`${perm.id}-${index}`}
                              permission={perm}
                              onRemove={handleRemoveAssigned}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <motion.button
                    whileHover={{ scale: saving ? 1 : 1.05 }}
                    whileTap={{ scale: saving ? 1 : 0.95 }}
                    onClick={handleSave}
                    disabled={saving}
                    className={`px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/30 transition-all duration-200 flex items-center space-x-2 ${
                      saving ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Save Permissions</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserPermissionManager