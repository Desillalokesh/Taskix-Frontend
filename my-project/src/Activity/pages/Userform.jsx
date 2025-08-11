import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import ApiService from '../../services/apiService';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Userform = () => {
  const { assignmentId, indicatorId } = useParams(); // Get both assignmentId and indicatorId from params
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine if this is edit mode or create mode
  const isEditMode = !!assignmentId;
  const isCreateMode = !!indicatorId && !assignmentId;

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
  const [currentIndicator, setCurrentIndicator] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      fetchEditData();
    } else if (isCreateMode) {
      fetchCreateData();
    } else {
      // Handle error - neither edit nor create mode
      toast.error('Invalid route parameters');
      navigate(-1);
    }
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

  // Fetch data for edit mode
  const fetchEditData = async () => {
    try {
      const [assignRes, dropdownRes, statesRes] = await Promise.all([
        ApiService.getUserAssignmentById(assignmentId),
        ApiService.fetchUsersAndLevels(),
        ApiService.getStates(),
      ]);

      // Get indicator details for edit mode
      if (assignRes.indicator) {
        const indicatorRes = await ApiService.getIndicatorById(assignRes.indicator);
        setCurrentIndicator(indicatorRes);
      }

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
      console.error('Error fetching edit data:', error);
      toast.error('Failed to load assignment data.');
      setLoading(false);
    }
  };

  // Fetch data for create mode
  const fetchCreateData = async () => {
    try {
      const [dropdownRes, statesRes, indicatorRes] = await Promise.all([
        ApiService.fetchUsersAndLevels(),
        ApiService.getStates(),
        ApiService.getIndicatorById(indicatorId)
      ]);

      setUsers(dropdownRes.users || []);
      setOrganizationLevels(dropdownRes.organization_levels || []);
      setStates(statesRes || []);
      setCurrentIndicator(indicatorRes);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching create data:', error);
      toast.error('Failed to load initial data.');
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

  const validateForm = () => {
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
    }

    return isValid;
  };

 const prepareSubmitData = () => {
  const level = formData.organization_level;

  return {
    user: formData.user,
    organization_level: level,
    state: formData.state || null,
    district: ['district', 'block', 'gram_panchayat', 'village'].includes(level) ? formData.district || null : null,
    block: ['block', 'gram_panchayat', 'village'].includes(level) ? formData.block || null : null,
    gram_panchayat: ['gram_panchayat', 'village'].includes(level) ? formData.gram_panchayat || null : null,
    village: ['village'].includes(level) ? formData.village || null : null,
  };
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData = prepareSubmitData();

    try {
      if (isEditMode) {
        // Update existing assignment
        await ApiService.updateUserAssignment(assignmentId, submitData);
        toast.success('Assignment updated successfully');
      } else {
        // Create new assignment
        await ApiService.assignUserToIndicator(indicatorId, submitData);
        toast.success('User assigned successfully');
      }
      
      navigate(-1);
    } catch (error) {
      console.error('Error submitting assignment:', error);
      
      // Handle specific error messages
      if (error.message && error.message.includes('already assigned')) {
        toast.error('This user is already assigned to this indicator and location.');
      } else {
        toast.error(isEditMode ? 'Update failed. Please try again.' : 'Assignment failed. Please try again.');
      }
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
        className="max-w-3xl mx-auto bg-white dark:bg-black border border-gray-200 dark:border-gray-800 shadow-2xl rounded-2xl overflow-hidden"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-800 dark:to-blue-900 p-8">
          <h2 className="text-3xl font-bold text-center text-white">
            {isEditMode ? 'Edit User Assignment' : 'Assign User to Indicator'}
          </h2>
        </div>

        <div className="p-8">
          {/* Display Indicator Info */}
          {currentIndicator && (
            <motion.div 
              className="mb-8 p-6 bg-blue-50 dark:bg-gray-900 border border-blue-200 dark:border-gray-700 rounded-xl"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h3 className="text-xl font-semibold text-blue-800 dark:text-blue-400 mb-3">
                {isEditMode ? 'Current Indicator' : 'Assigning to Indicator'}
              </h3>
              <p className="text-blue-700 dark:text-blue-300 text-lg">
                <strong>Name:</strong> {currentIndicator.name}
              </p>
              {currentIndicator.description && (
                <p className="text-blue-700 dark:text-blue-300 mt-2">
                  <strong>Description:</strong> {currentIndicator.description}
                </p>
              )}
            </motion.div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* User Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                User <span className="text-blue-600">*</span>
              </label>
              <select
                name="user"
                value={formData.user}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                Organization Level <span className="text-blue-600">*</span>
              </label>
              <select
                name="organization_level"
                value={formData.organization_level}
                onChange={handleChange}
                required
                className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                  State <span className="text-blue-600">*</span>
                </label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                  District <span className="text-blue-600">*</span>
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  required
                  className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
              >
                <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                  Block <span className="text-blue-600">*</span>
                </label>
                <select
                  name="block"
                  value={formData.block}
                  onChange={handleChange}
                  required
                  className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
              >
                <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                  Gram Panchayat <span className="text-blue-600">*</span>
                </label>
                <select
                  name="gram_panchayat"
                  value={formData.gram_panchayat}
                  onChange={handleChange}
                  required
                  className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}
              >
                <label className="block text-sm font-semibold text-black dark:text-white mb-3">
                  Village <span className="text-blue-600">*</span>
                </label>
                <select
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  required
                  className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-black text-black dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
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

            {/* Buttons */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 pt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.0 }}
            >
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                {isEditMode ? 'Update Assignment' : 'Assign User'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 bg-gray-600 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 text-white py-4 px-6 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 bg-black hover:bg-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700 text-white py-4 px-6 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Cancel
              </button>
            </motion.div>
          </form>

          {/* Display Current Selection */}
          {formData.organization_level && (
            <motion.div 
              className="mt-10 p-6 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.1 }}
            >
              <h3 className="text-xl font-semibold text-black dark:text-white mb-4">Current Selection:</h3>
              <div className="space-y-3 text-sm">
                <p className="text-black dark:text-white">
                  <strong className="text-blue-600">Organization Level:</strong> {formData.organization_level.replace('_', ' ').toUpperCase()}
                </p>
                {formData.state && (
                  <p className="text-black dark:text-white">
                    <strong className="text-blue-600">State:</strong> {states.find(s => s.id == formData.state)?.name}
                  </p>
                )}
                {formData.district && (
                  <p className="text-black dark:text-white">
                    <strong className="text-blue-600">District:</strong> {districts.find(d => d.id == formData.district)?.name}
                  </p>
                )}
                {formData.block && (
                  <p className="text-black dark:text-white">
                    <strong className="text-blue-600">Block:</strong> {blocks.find(b => b.id == formData.block)?.name}
                  </p>
                )}
                {formData.gram_panchayat && (
                  <p className="text-black dark:text-white">
                    <strong className="text-blue-600">Gram Panchayat:</strong> {gramPanchayats.find(gp => gp.id == formData.gram_panchayat)?.name}
                  </p>
                )}
                {formData.village && (
                  <p className="text-black dark:text-white">
                    <strong className="text-blue-600">Village:</strong> {villages.find(v => v.id == formData.village)?.name}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Userform;