// src/pages/Donor.jsx

import React, { useEffect, useState } from 'react';
import { FaUserTie, FaEnvelope, FaPhone } from 'react-icons/fa';
import { motion } from 'framer-motion';
import apiService from '../../services/apiService';

const Donor = () => {
  const [donors, setDonors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      const data = await apiService.getDonors();
      setDonors(data);
    } catch (error) {
      console.error('Failed to fetch donors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <p className="p-4">Loading donors...</p>;
  }

  return (
    <div className="p-6 bg-white dark:bg-gray-900 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Donor List</h2>
      {donors.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No donors found.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {donors.map((donor) => (
            <motion.div
              key={donor.id}
              className="bg-gray-100 dark:bg-gray-800 p-4 rounded-xl shadow-md"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-xl font-semibold text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-2">
                <FaUserTie /> {donor.name}
              </h3>
              <p className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <FaEnvelope /> {donor.contact_person_email}
              </p>
              <p className="text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <FaPhone /> {donor.contact_person_mobile}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Donor;
