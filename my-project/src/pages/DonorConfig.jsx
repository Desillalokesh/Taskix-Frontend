import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Users, Mail, Phone, Building } from 'lucide-react';
import { motion } from 'framer-motion';
import apiService from '../services/apiService';

const DonorConfig = () => {
  const [donors, setDonors] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentDonorId, setCurrentDonorId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contact_person_name: '',
    contact_person_email: '',
    contact_person_mobile: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDonors = async () => {
    try {
      const data = await apiService.request('/donors/');
      setDonors(data);
    } catch (err) {
      setError('Failed to fetch donors. Please login again.');
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const openModal = (donor = null) => {
    if (donor) {
      setFormData(donor);
      setCurrentDonorId(donor.id);
      setIsEditing(true);
    } else {
      setFormData({
        name: '',
        contact_person_name: '',
        contact_person_email: '',
        contact_person_mobile: '',
      });
      setIsEditing(false);
      setCurrentDonorId(null);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setFormData({ name: '', contact_person_name: '', contact_person_email: '', contact_person_mobile: '' });
    setError('');
  };

  const handleSave = async () => {
    try {
      if (isEditing) {
      await apiService.request(`/donors/${currentDonorId}/`, {
        method: 'PUT',
        body: {
          name: formData.name,
          contact_person_name: formData.contact_person_name,
          contact_person_email: formData.contact_person_email,
          contact_person_mobile: formData.contact_person_mobile,
        },
      });

        setSuccess('Donor updated successfully');
      } else {
        await apiService.request('/donors/', {
          method: 'POST',
          body: formData,
        });
        setSuccess('Donor added successfully');
      }
      closeModal();
      fetchDonors();
    } catch (err) {
      setError(err.message || 'Something went wrong');
      console.error('Donor error:', err);
    }
  };

  const deleteDonor = async (id) => {
    if (!window.confirm('Are you sure you want to delete this donor?')) return;
    try {
      await apiService.request(`/donors/${id}/`, {
        method: 'DELETE',
      });
      setSuccess('Donor deleted successfully');
      fetchDonors();
    } catch (err) {
      setError('Failed to delete donor');
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 text-gray-900 dark:text-gray-100">
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 sm:mb-8 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 sm:p-3 bg-blue-600 rounded-xl shadow-lg">
                <Users size={20} className="text-white sm:w-6 sm:h-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Donor Management
                </h1>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">
                  Manage your donors and their contact information
                </p>
              </div>
            </div>
            <motion.button 
              onClick={() => openModal()} 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200 font-medium text-sm sm:text-base"
            >
              <Plus size={18} className="sm:w-5 sm:h-5" /> 
              <span className="hidden xs:inline">Add New Donor</span>
              <span className="xs:hidden">Add Donor</span>
            </motion.button>
          </div>

          {/* Alerts */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl shadow-sm"
            >
              <div className="flex items-center gap-2 text-sm sm:text-base">
                <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                <span className="break-words">{error}</span>
              </div>
            </motion.div>
          )}
          
          {success && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 sm:mb-6 p-3 sm:p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl shadow-sm"
            >
              <div className="flex items-center gap-2 text-sm sm:text-base">
                <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                <span className="break-words">{success}</span>
              </div>
            </motion.div>
          )}

          {/* Desktop Table View - Hidden on mobile */}
          <div className="hidden md:block bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 border-b border-gray-200 dark:border-gray-600">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <Building size={16} />
                        Organization
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <Users size={16} />
                        Contact Person
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <Mail size={16} />
                        Email
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      <div className="flex items-center gap-2">
                        <Phone size={16} />
                        Mobile
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {donors.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <Users size={24} className="text-gray-400" />
                          </div>
                          <div>
                            <p className="text-gray-500 dark:text-gray-400 font-medium">No donors found</p>
                            <p className="text-sm text-gray-400 dark:text-gray-500">Get started by adding your first donor</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    donors.map((donor, index) => (
                      <motion.tr 
                        key={donor.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`
                          hover:bg-blue-50 dark:hover:bg-gray-700/50 transition-all duration-200 cursor-pointer border-l-4 border-transparent hover:border-blue-500
                          ${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50/50 dark:bg-gray-800/50'}
                        `}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {donor.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-gray-900 dark:text-gray-100 truncate">{donor.name}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">Organization</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-900 dark:text-gray-100 font-medium">
                            {donor.contact_person_name || (
                              <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {donor.contact_person_email ? (
                            <div className="flex items-center gap-2">
                              <Mail size={14} className="text-gray-400 flex-shrink-0" />
                              <a 
                                href={`mailto:${donor.contact_person_email}`}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors truncate"
                              >
                                {donor.contact_person_email}
                              </a>
                            </div>
                          ) : (
                            <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {donor.contact_person_mobile ? (
                            <div className="flex items-center gap-2">
                              <Phone size={14} className="text-gray-400 flex-shrink-0" />
                              <a 
                                href={`tel:${donor.contact_person_mobile}`}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                              >
                                {donor.contact_person_mobile}
                              </a>
                            </div>
                          ) : (
                            <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-2">
                            <motion.button 
                              onClick={() => openModal(donor)} 
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200"
                              title="Edit donor"
                            >
                              <Pencil size={16} />
                            </motion.button>
                            <motion.button 
                              onClick={() => deleteDonor(donor.id)} 
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className="p-2 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
                              title="Delete donor"
                            >
                              <Trash2 size={16} />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View - Shown only on mobile */}
          <div className="md:hidden space-y-4">
            {donors.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <Users size={24} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">No donors found</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">Get started by adding your first donor</p>
                  </div>
                </div>
              </div>
            ) : (
              donors.map((donor, index) => (
                <motion.div
                  key={donor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-xl transition-shadow duration-200"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {donor.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate text-lg">{donor.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Organization</p>
                      </div>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <motion.button 
                        onClick={() => openModal(donor)} 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200"
                        title="Edit donor"
                      >
                        <Pencil size={18} />
                      </motion.button>
                      <motion.button 
                        onClick={() => deleteDonor(donor.id)} 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
                        title="Delete donor"
                      >
                        <Trash2 size={18} />
                      </motion.button>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="space-y-3">
                    {/* Contact Person */}
                    <div className="flex items-center gap-3">
                      <Users size={16} className="text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Contact Person</p>
                        <p className="text-gray-900 dark:text-gray-100 font-medium truncate">
                          {donor.contact_person_name || (
                            <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Email</p>
                        {donor.contact_person_email ? (
                          <a 
                            href={`mailto:${donor.contact_person_email}`}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors truncate block"
                          >
                            {donor.contact_person_email}
                          </a>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                        )}
                      </div>
                    </div>

                    {/* Mobile */}
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-400 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Mobile</p>
                        {donor.contact_person_mobile ? (
                          <a 
                            href={`tel:${donor.contact_person_mobile}`}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                          >
                            {donor.contact_person_mobile}
                          </a>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 italic">Not specified</span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Stats Card */}
          <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Users size={20} className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Donors</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{donors.length}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Donors</p>
                <p className="text-base sm:text-lg font-semibold text-green-600 dark:text-green-400">{donors.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 sm:px-6 py-4 text-white sticky top-0">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-semibold">
                  {isEditing ? 'Edit Donor' : 'Add New Donor'}
                </h2>
                <button 
                  onClick={closeModal} 
                  className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Building size={16} />
                  Organization Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter organization name"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Users size={16} />
                  Contact Person Name
                </label>
                <input
                  type="text"
                  name="contact_person_name"
                  value={formData.contact_person_name}
                  onChange={handleChange}
                  placeholder="Enter contact person name"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Mail size={16} />
                  Email Address
                </label>
                <input
                  type="email"
                  name="contact_person_email"
                  value={formData.contact_person_email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Phone size={16} />
                  Mobile Number
                </label>
                <input
                  type="text"
                  name="contact_person_mobile"
                  value={formData.contact_person_mobile}
                  onChange={handleChange}
                  placeholder="Enter mobile number"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm sm:text-base"
                />
              </div>

              <motion.button
                onClick={handleSave}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200 mt-6 text-sm sm:text-base"
              >
                {isEditing ? 'Update Donor' : 'Add Donor'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DonorConfig;