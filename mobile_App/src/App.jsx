// App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import FormDetail from './components/FormDetail';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';
import FormSubmissionsTable from './components/FormSubmissionsTable';
function App() {
  return (
    <Router>
<div className="font-serif text-[15px] sm:text-[15px] md:text-[15px]">        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen"
        >
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/form/:formId"
              element={
                <ProtectedRoute>
                  <FormDetail />
                </ProtectedRoute>
              }
            />
            <Route
    path="/form-submissions"
    element={
      <ProtectedRoute>
        <FormSubmissionsTable />
      </ProtectedRoute>
    }
  />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </motion.div>
      </div>
    </Router>
  );
}

export default App;