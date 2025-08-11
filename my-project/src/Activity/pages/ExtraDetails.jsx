import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApiService from '../../services/apiService';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { FaSave, FaUndo, FaTimes, FaTrash } from 'react-icons/fa';

const ExtraDetails = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    user: '',
    organization_level: '',
    state: '',
    district: '',
    block: '',
    gram_panchayat: '',
    village: ''
  });

  const [users, setUsers] = useState([]);
  const [organizationLevels, setOrganizationLevels] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [gramPanchayats, setGramPanchayats] = useState([]);
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Reset dependent fields when parent changes
  useEffect(() => {
    resetLocationFields();
  }, [formData.organization_level]);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      district: '',
      block: '',
      gram_panchayat: '',
      village: ''
    }));
    setDistricts([]);
    setBlocks([]);
    setGramPanchayats([]);
    setVillages([]);
    if (formData.state) {
      fetchDistricts(formData.state);
    }
  }, [formData.state]);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      block: '',
      gram_panchayat: '',
      village: ''
    }));
    setBlocks([]);
    setGramPanchayats([]);
    setVillages([]);
    if (formData.district) {
      fetchBlocks(formData.district);
    }
  }, [formData.district]);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      gram_panchayat: '',
      village: ''
    }));
    setGramPanchayats([]);
    setVillages([]);
    if (formData.block) {
      fetchGramPanchayats(formData.block);
    }
  }, [formData.block]);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      village: ''
    }));
    setVillages([]);
    if (formData.gram_panchayat) {
      fetchVillages(formData.gram_panchayat);
    }
  }, [formData.gram_panchayat]);

  const resetLocationFields = () => {
    setFormData(prev => ({
      ...prev,
      state: '',
      district: '',
      block: '',
      gram_panchayat: '',
      village: ''
    }));
    setDistricts([]);
    setBlocks([]);
    setGramPanchayats([]);
    setVillages([]);
  };

  const fetchInitialData = async () => {
    try {
      const [assignRes, dropdownRes, statesRes] = await Promise.all([
        ApiService.getUserAssignmentById(assignmentId),
        ApiService.fetchUsersAndLevels(),
        ApiService.getStates(),
      ]);

      setFormData({
        user: assignRes.user || '',
        organization_level: assignRes.organization_level || '',
        state: assignRes.state || '',
        district: assignRes.district || '',
        block: assignRes.block || '',
        gram_panchayat: assignRes.gram_panchayat || '',
        village: assignRes.village || ''
      });

      setUsers(dropdownRes.users || []);
      setOrganizationLevels(dropdownRes.organization_levels || []);
      setStates(statesRes || []);

      // Load dependent data based on existing assignment
      if (assignRes.state) {
        const districtsRes = await ApiService.getDistricts(assignRes.state);
        setDistricts(districtsRes || []);
      }
      if (assignRes.district) {
        const blocksRes = await ApiService.getBlocks(assignRes.district);
        setBlocks(blocksRes || []);
      }
      if (assignRes.block) {
        const panchayatsRes = await ApiService.getGramPanchayats(assignRes.block);
        setGramPanchayats(panchayatsRes || []);
      }
      if (assignRes.gram_panchayat) {
        const villagesRes = await ApiService.getVillages(assignRes.gram_panchayat);
        setVillages(villagesRes || []);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching initial data:', error);
      toast.error('Failed to load data.');
      setLoading(false);
    }
  };

  const fetchDistricts = async (stateId) => {
    try {
      const districtsRes = await ApiService.getDistricts(stateId);
      setDistricts(districtsRes || []);
    } catch (error) {
      console.error('Error fetching districts:', error);
      toast.error('Failed to load districts.');
    }
  };

  const fetchBlocks = async (districtId) => {
    try {
      const blocksRes = await ApiService.getBlocks(districtId);
      setBlocks(blocksRes || []);
    } catch (error) {
      console.error('Error fetching blocks:', error);
      toast.error('Failed to load blocks.');
    }
  };

  const fetchGramPanchayats = async (blockId) => {
    try {
      const panchayatsRes = await ApiService.getGramPanchayats(blockId);
      setGramPanchayats(panchayatsRes || []);
    } catch (error) {
      console.error('Error fetching gram panchayats:', error);
      toast.error('Failed to load gram panchayats.');
    }
  };

  const fetchVillages = async (gramPanchayatId) => {
    try {
      const villagesRes = await ApiService.getVillages(gramPanchayatId);
      setVillages(villagesRes || []);
    } catch (error) {
      console.error('Error fetching villages:', error);
      toast.error('Failed to load villages.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const shouldShowField = (field) => {
    const level = formData.organization_level;
    const hierarchy = ['state', 'district', 'block', 'gram_panchayat', 'village'];
    const levelIndex = hierarchy.indexOf(level);
    const fieldIndex = hierarchy.indexOf(field);
    return levelIndex >= fieldIndex;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields based on organization level
    const level = formData.organization_level;
    let isValid = true;
    let errorMessage = '';

    if (!formData.user) {
      isValid = false;
      errorMessage = 'User is required.';
    } else if (!level) {
      isValid = false;
      errorMessage = 'Organization level is required.';
    } else if (level === 'state' && !formData.state) {
      isValid = false;
      errorMessage = 'State is required for state level organization.';
    } else if (level === 'district' && (!formData.state || !formData.district)) {
      isValid = false;
      errorMessage = 'State and District are required for district level organization.';
    } else if (level === 'block' && (!formData.state || !formData.district || !formData.block)) {
      isValid = false;
      errorMessage = 'State, District and Block are required for block level organization.';
    } else if (level === 'gram_panchayat' && (!formData.state || !formData.district || !formData.block || !formData.gram_panchayat)) {
      isValid = false;
      errorMessage = 'State, District, Block and Gram Panchayat are required for gram panchayat level organization.';
    } else if (level === 'village' && (!formData.state || !formData.district || !formData.block || !formData.gram_panchayat || !formData.village)) {
      isValid = false;
      errorMessage = 'All location fields are required for village level organization.';
    }

    if (!isValid) {
      toast.error(errorMessage);
      return;
    }

    try {
      // Prepare data for submission - only include relevant fields based on organization level
      const submitData = {
        user: formData.user,
        organization_level: formData.organization_level,
      };

      // Add location fields based on organization level
      if (shouldShowField('state')) submitData.state = formData.state;
      if (shouldShowField('district') && formData.district) submitData.district = formData.district;
      if (shouldShowField('block') && formData.block) submitData.block = formData.block;
      if (shouldShowField('gram_panchayat') && formData.gram_panchayat) submitData.gram_panchayat = formData.gram_panchayat;
      if (formData.organization_level === 'village' && formData.village) submitData.village = formData.village;

      await ApiService.updateUserAssignment(assignmentId, submitData);
      toast.success('Assignment updated successfully');
      navigate(-1);
    } catch (error) {
      console.error('Error updating assignment:', error);
      toast.error('Update failed. Please try again.');
    }
  };

  const handleReset = () => {
    setFormData({
      user: '',
      organization_level: '',
      state: '',
      district: '',
      block: '',
      gram_panchayat: '',
      village: ''
    });
    resetLocationFields();
  };

  const handleDelete = async () => {
    if (!assignmentId) {
      toast.error('Assignment ID not found');
      return;
    }

    const confirmDelete = window.confirm('Are you sure you want to delete this assignment? This action cannot be undone.');
    if (!confirmDelete) return;

    try {
      await ApiService.deleteUserAssignment(assignmentId);
      toast.success('Assignment deleted successfully');
      navigate(-1); // Go back to previous page
    } catch (error) {
      console.error('Error deleting assignment:', error);
      toast.error('Delete failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white dark:bg-black">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black py-8 px-4">
      <motion.div
        className="max-w-3xl mx-auto p-8 bg-white dark:bg-black border border-gray-200 dark:border-gray-700 shadow-2xl rounded-2xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-black dark:text-white mb-2">
            Edit User Assignment
          </h2>
          <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full"></div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Selection */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label className="block text-sm font-semibold text-black dark:text-white mb-3">
              User <span className="text-blue-500">*</span>
            </label>
            <select
              name="user"
              value={formData.user}
              onChange={handleChange}
              required
              className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-black text-black dark:text-white
                         focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                         transition-all duration-200 hover:border-blue-400"
            >
              <option value="">-- Select User --</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.first_name} {user.last_name} ({user.email})
                </option>
              ))}
            </select>
          </motion.div>

          {/* Organization Level */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-sm font-semibold text-black dark:text-white mb-3">
              Organization Level <span className="text-blue-500">*</span>
            </label>
            <select
              name="organization_level"
              value={formData.organization_level}
              onChange={handleChange}
              required
              className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-black text-black dark:text-white
                         focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                         transition-all duration-200 hover:border-blue-400"
            >
              <option value="">Select Organization Level</option>
              {organizationLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </motion.div>

          {/* State */}
          {shouldShowField('state') && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                State <span className="text-blue-500">*</span>
              </label>
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-black text-black dark:text-white
                           focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                           transition-all duration-200 hover:border-blue-400"
              >
                <option value="">Select State</option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
              </select>
            </motion.div>
          )}

          {/* District */}
          {shouldShowField('district') && formData.state && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                District <span className="text-blue-500">*</span>
              </label>
              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-black text-black dark:text-white
                           focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                           transition-all duration-200 hover:border-blue-400"
              >
                <option value="">Select District</option>
                {districts.map((district) => (
                  <option key={district.id} value={district.id}>
                    {district.name}
                  </option>
                ))}
              </select>
            </motion.div>
          )}

          {/* Block */}
          {shouldShowField('block') && formData.district && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                Block <span className="text-blue-500">*</span>
              </label>
              <select
                name="block"
                value={formData.block}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-black text-black dark:text-white
                           focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                           transition-all duration-200 hover:border-blue-400"
              >
                <option value="">Select Block</option>
                {blocks.map((block) => (
                  <option key={block.id} value={block.id}>
                    {block.name}
                  </option>
                ))}
              </select>
            </motion.div>
          )}

          {/* Gram Panchayat */}
          {shouldShowField('gram_panchayat') && formData.block && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                Gram Panchayat <span className="text-blue-500">*</span>
              </label>
              <select
                name="gram_panchayat"
                value={formData.gram_panchayat}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-black text-black dark:text-white
                           focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                           transition-all duration-200 hover:border-blue-400"
              >
                <option value="">Select Gram Panchayat</option>
                {gramPanchayats.map((panchayat) => (
                  <option key={panchayat.id} value={panchayat.id}>
                    {panchayat.name}
                  </option>
                ))}
              </select>
            </motion.div>
          )}

          {/* Village */}
          {formData.organization_level === 'village' && formData.gram_panchayat && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                Village <span className="text-blue-500">*</span>
              </label>
              <select
                name="village"
                value={formData.village}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg 
                           bg-white dark:bg-black text-black dark:text-white
                           focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
                           transition-all duration-200 hover:border-blue-400"
              >
                <option value="">Select Village</option>
                {villages.map((village) => (
                  <option key={village.id} value={village.id}>
                    {village.name}
                  </option>
                ))}
              </select>
            </motion.div>
          )}

          {/* Action Buttons */}
          <motion.div
            className="flex flex-wrap gap-4 pt-8 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <button
              type="submit"
              title="Update Assignment"
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg 
                         transition-all duration-200 transform hover:scale-105 hover:shadow-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <FaSave size={16} />
              <span className="hidden sm:inline">Update</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              title="Reset Form"
              className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg 
                         transition-all duration-200 transform hover:scale-105 hover:shadow-lg
                         focus:outline-none focus:ring-2 focus:ring-gray-500/50"
            >
              <FaUndo size={16} />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              title="Cancel"
              className="flex items-center gap-2 bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-lg 
                         transition-all duration-200 transform hover:scale-105 hover:shadow-lg
                         focus:outline-none focus:ring-2 focus:ring-gray-400/50"
            >
              <FaTimes size={16} />
              <span className="hidden sm:inline">Cancel</span>
            </button>

            <button
              type="button"
              onClick={handleDelete}
              title="Delete Assignment"
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg 
                         transition-all duration-200 transform hover:scale-105 hover:shadow-lg
                         focus:outline-none focus:ring-2 focus:ring-red-500/50"
            >
              <FaTrash size={16} />
              <span className="hidden sm:inline">Delete</span>
            </button>
          </motion.div>
        </form>

        {/* Current Selection Display */}
        {formData.organization_level && (
          <motion.div
            className="mt-10 p-6 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <h3 className="text-xl font-bold text-black dark:text-white mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              Current Selection
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Level:</span>
                  <span className="text-sm text-black dark:text-white bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">
                    {formData.organization_level.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                {formData.state && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">State:</span>
                    <span className="text-sm text-black dark:text-white">
                      {states.find(s => s.id == formData.state)?.name}
                    </span>
                  </div>
                )}
                {formData.district && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">District:</span>
                    <span className="text-sm text-black dark:text-white">
                      {districts.find(d => d.id == formData.district)?.name}
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {formData.block && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Block:</span>
                    <span className="text-sm text-black dark:text-white">
                      {blocks.find(b => b.id == formData.block)?.name}
                    </span>
                  </div>
                )}
                {formData.gram_panchayat && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Gram Panchayat:</span>
                    <span className="text-sm text-black dark:text-white">
                      {gramPanchayats.find(gp => gp.id == formData.gram_panchayat)?.name}
                    </span>
                  </div>
                )}
                {formData.village && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Village:</span>
                    <span className="text-sm text-black dark:text-white">
                      {villages.find(v => v.id == formData.village)?.name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default ExtraDetails;