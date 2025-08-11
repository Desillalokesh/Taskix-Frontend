import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import {
  LogOut, Menu, Sun, Moon, Settings, FileBarChart2, FileText,
  Users, Globe, Shield, Layers, ClipboardList, Handshake,
  MapPin, File, Home, ChevronDown, ChevronRight
} from 'lucide-react';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [showConfigSubmenu, setShowConfigSubmenu] = useState(false);
  const [showExportSubmenu, setShowExportSubmenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    
    if (darkMode) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      body.style.colorScheme = 'dark';
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      body.style.colorScheme = 'light';
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const NavLink = ({ to, icon, label }) => (
    <Link
      to={to}
      className={`group relative flex items-center space-x-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-500 transform hover:scale-[1.02] active:scale-[0.98] backdrop-blur-sm border border-transparent
        ${location.pathname === to
          ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-600 dark:text-blue-400 shadow-lg shadow-blue-500/25 border-blue-500/30 dark:border-blue-400/30'
          : 'text-gray-700 dark:text-gray-300 hover:bg-white/40 dark:hover:bg-white/5 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-white/5 hover:border-white/20 dark:hover:border-white/10'}
      `}
    >
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${location.pathname === to ? 'opacity-100' : ''}`}></div>
      <span className={`relative z-10 transition-all duration-500 ${location.pathname === to ? 'scale-110 drop-shadow-lg' : 'group-hover:scale-110 group-hover:drop-shadow-lg'}`}>
        {icon}
      </span>
      {sidebarOpen && <span className="relative z-10 font-medium tracking-wide">{label}</span>}
      {location.pathname === to && (
        <div className="absolute right-2 w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg shadow-blue-500/50 animate-pulse"></div>
      )}
    </Link>
  );

  const SubmenuButton = ({ onClick, isOpen, icon, label, children }) => (
    <div className="space-y-2">
      <button
        onClick={onClick}
        className="w-full group relative flex items-center justify-between px-4 py-3 rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-white/40 dark:hover:bg-white/5 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-500 transform hover:scale-[1.02] backdrop-blur-sm border border-transparent hover:border-white/20 dark:hover:border-white/10 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-white/5"
      >
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="relative z-10 flex items-center space-x-3">
          <span className="transition-all duration-500 group-hover:scale-110 group-hover:drop-shadow-lg group-hover:rotate-12">
            {icon}
          </span>
          {sidebarOpen && <span className="text-sm font-medium tracking-wide">{label}</span>}
        </div>
        {sidebarOpen && (
          <div className={`relative z-10 transition-all duration-500 ${isOpen ? 'rotate-180 text-blue-500' : 'group-hover:rotate-90'}`}>
            <ChevronDown size={16} />
          </div>
        )}
      </button>
      {sidebarOpen && (
        <div className={`ml-6 space-y-1 transition-all duration-700 ease-in-out overflow-hidden ${isOpen ? 'max-h-96 opacity-100 translate-y-0' : 'max-h-0 opacity-0 -translate-y-4'}`}>
          {children}
        </div>
      )}
    </div>
  );

  return (
    
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-blue-900/20 dark:to-indigo-900/20 text-gray-900 dark:text-gray-100 transition-all duration-700">
      {/* Animated background elements */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-br from-indigo-400/10 to-cyan-400/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Sidebar */}
      {sidebarOpen && (
  <aside className="h-full fixed z-30 top-0 left-0 w-80 backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 border-r border-white/20 dark:border-gray-800/50 shadow-2xl shadow-black/10 dark:shadow-black/50 overflow-y-auto transition-all duration-700 ease-in-out">
    {/* Sidebar content here (same as before) */}
        {/* Enhanced glass effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/5 dark:to-transparent"></div>
        
        {/* Logo Section */}
        <div className="relative h-24 flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-sm"></div>
          <div className="relative z-10 text-center">
            <h1 className={`font-black text-3xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent transition-all duration-700 ${sidebarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
              PHIA Admin
            </h1>
            <div className={`absolute inset-0 flex items-center justify-center text-blue-600 dark:text-blue-400 text-2xl font-black transition-all duration-700 ${sidebarOpen ? 'opacity-0 scale-0' : 'opacity-100 scale-100'}`}>
              <span className="relative">
                PHIA
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent animate-pulse"></div>
              </span>
            </div>
          </div>
        </div>

        <nav className="relative z-10 p-6 space-y-4">
          {/* Configuration Menu */}
          <SubmenuButton
            onClick={() => setShowConfigSubmenu(!showConfigSubmenu)}
            isOpen={showConfigSubmenu}
            icon={<Settings className="w-5 h-5" />}
            label="Configuration"
          >
            <NavLink to="/config/user" icon={<Users className="w-4 h-4" />} label="User" />
            <NavLink to="/config/organization" icon={<Globe className="w-4 h-4" />} label="AdminUer" />
            <NavLink to="/config/hierarchy" icon={<Shield className="w-4 h-4" />} label=" Organization Hierarchy" />
            <NavLink to="/config/role" icon={<Layers className="w-4 h-4" />} label="Role" />
            <NavLink to="/config/data-form" icon={<ClipboardList className="w-4 h-4" />} label="Data Form" />
            <NavLink to="/config/donor" icon={<Handshake className="w-4 h-4" />} label="Donor" />
            <NavLink to="/config/location" icon={<MapPin className="w-4 h-4" />} label="Data location" />
          </SubmenuButton>

          <NavLink to="/project" icon={<FileText className="w-5 h-5" />} label="Project" />
          <NavLink to="/beneficiary" icon={<Users className="w-5 h-5" />} label="Beneficiary" />

          {/* Export Reports */}
          <SubmenuButton
            onClick={() => setShowExportSubmenu(!showExportSubmenu)}
            isOpen={showExportSubmenu}
            icon={<FileBarChart2 className="w-5 h-5" />}
            label="Export Reports"
          >
            <NavLink to="/export/beneficiary" icon={<File className="w-4 h-4" />} label="Beneficiary Data" />
          </SubmenuButton>

          <NavLink to="/household-testing" icon={<Home className="w-5 h-5" />} label="Form_User" />
        </nav>
      </aside>
)}
      {/* Main Area */}
<div className={`flex flex-col flex-1 transition-all duration-700 ease-in-out ${sidebarOpen ? 'ml-80' : 'ml-0'}`}>
        {/* Enhanced Top Header */}
        <header className="sticky top-0 z-40 flex justify-between items-center px-8 py-6 backdrop-blur-xl bg-white/60 dark:bg-gray-900/60 border-b border-white/20 dark:border-gray-800/50 shadow-xl shadow-black/5 dark:shadow-black/50">
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="group relative p-3 rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-white/40 dark:hover:bg-white/5 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-500 transform hover:scale-110 active:scale-95 backdrop-blur-sm border border-transparent hover:border-white/20 dark:hover:border-white/10 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-white/5"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <Menu className="relative z-10 w-6 h-6 transition-transform duration-500 group-hover:rotate-180" />
            </button>
            <div className="relative">
              <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent drop-shadow-lg">
                Dashboard
              </h1>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-xl -z-10 animate-pulse"></div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-3 px-6 py-3 rounded-2xl backdrop-blur-sm bg-white/40 dark:bg-white/5 border border-white/20 dark:border-gray-800/50 shadow-lg shadow-black/5 dark:shadow-black/20">
              <div className="relative">
                <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full shadow-lg shadow-green-500/50 animate-pulse"></div>
                <div className="absolute inset-0 w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-ping opacity-50"></div>
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 tracking-wide">
                {user?.first_name || user?.username}
              </span>
            </div>
            
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className="group relative p-3 rounded-2xl backdrop-blur-sm bg-white/40 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-white/10 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-500 transform hover:scale-110 active:scale-95 border border-white/20 dark:border-gray-800/50 shadow-lg shadow-black/5 dark:shadow-black/20"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10 transition-all duration-500 group-hover:rotate-180 group-hover:scale-110">
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </div>
            </button>
            
            <button 
              onClick={handleLogout} 
              className="group relative flex items-center space-x-3 px-6 py-3 rounded-2xl backdrop-blur-sm bg-red-50/80 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100/80 dark:hover:bg-red-900/40 transition-all duration-500 transform hover:scale-105 active:scale-95 border border-red-200/50 dark:border-red-800/50 shadow-lg shadow-red-500/10 dark:shadow-red-500/20"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-red-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <LogOut className="relative z-10 w-5 h-5 transition-all duration-500 group-hover:scale-110 group-hover:-rotate-12" />
              <span className="relative z-10 text-sm font-semibold tracking-wide">Logout</span>
            </button>
          </div>
        </header>

        {/* Enhanced Page Content */}
        <main className="relative p-8 overflow-y-auto flex-1 transition-all duration-700">
          <div className="relative z-10 animate-fadeIn">
            <Outlet />
          </div>
          {/* Content background effects */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-white/10 dark:from-white/5 dark:via-transparent dark:to-white/5 backdrop-blur-3xl"></div>
        </main>
      </div>

      {/* Custom styles for animations */}
      <style >{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.8s ease-out;
        }
        
        /* Smooth scrollbar styling */
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.3);
          border-radius: 10px;
          backdrop-filter: blur(10px);
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.5);
        }
        
        /* Enhanced glass effect */
        .glass-effect {
          backdrop-filter: blur(20px) saturate(180%);
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .dark .glass-effect {
          background: rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;