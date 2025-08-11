import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import UserPermissionManager from './Role_permisssion/UserPermissionManager';
import PermissionList from './Role_permisssion/PermissionList';
import UserConfig from './pages/UserConfig';
import OrganizationConfig from './pages/OrganizationConfig';
import HierarchyConfig from './pages/HierarchyConfig';
import RoleConfig from './pages/RoleConfig';
import DataForm from './pages/DataForm';
import DonorConfig from './pages/DonorConfig';
import LocationConfig from './pages/LocationConfig';
import Project from './pages/Project';
import Beneficiary from './pages/Beneficiary';
import ExportBeneficiary from './pages/ExportBeneficiary';
import ExportActivity from './pages/ExportActivity';
import HouseholdTesting from './pages/HouseholdTesting';
import { ToastContainer } from 'react-toastify';
import ErrorBoundary from './hooks/ErrorBoundary';
import Hierarchy from './Hierachy/Hierachy';
import WorkingConfig from './Activity/pages/WorkingConfig';
import AssignUser from './Activity/pages/AssignUser';
import ExtraDetails from './Activity/pages/ExtraDetails';
import Userform from './Activity/pages/Userform';
import Activities from './Activity/Activities';
import Donor from './Activity/pages/Donor';
import Indicator from './Activity/pages/Indicator';
import IndicatorForm from './Activity/pages/IndicatorForm';
import 'react-toastify/dist/ReactToastify.css';
import FormFill from './pages/FormFill';
function App() {
  return (
    <AuthProvider>
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
        style={{ zIndex: 999999, position: 'fixed', top: '80px' }} 
      />
      <Router>
        <Routes>
          <Route path="/login" element={<AdminLogin />} />

          <Route
            path="/"
            element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>}
          >
            {/* Config Routes */}
            <Route path="config/user" element={<UserConfig />} />
            <Route path="config/organization" element={<OrganizationConfig />} />
            <Route path="config/hierarchy" element={<HierarchyConfig />} />
            <Route path="config/role" element={<RoleConfig />} />
            <Route path="config/data-form" element={<DataForm />} />
            <Route path="config/donor" element={<DonorConfig />} />
            <Route path="config/location" element={<LocationConfig />} />

            {/* Project & Data Routes */}
            <Route path="project" element={<Project />} />
            <Route path="beneficiary" element={<ErrorBoundary><Beneficiary /></ErrorBoundary>} />
            <Route path="export/beneficiary" element={<ExportBeneficiary />} />
            <Route path="export/activity" element={<ExportActivity />} />
            <Route path="household-testing" element={<HouseholdTesting />} />

            {/* Permission Routes */}
            <Route path="permissions/list" element={<ErrorBoundary><PermissionList /></ErrorBoundary>} />
            <Route path="permissions/user-manager" element={<UserPermissionManager />} />

            {/* Hierarchy Routes */}
            <Route path="admin/create-hierarchy" element={<Hierarchy />} />
            <Route path="admin/edit-hierarchy/:id" element={<Hierarchy />} />

            {/* Nested Activity Tabs under a project */}
            <Route path="activities/:projectId" element={<Activities />}>
              <Route index element={<Navigate to="donor" />} />
              <Route path="donor" element={<Donor />} />
              <Route path="indicator" element={<Indicator />} /></Route>
            <Route path="project/:projectId/indicator" element={<IndicatorForm />} />     
            <Route path="project/:projectId/indicator/:indicatorId" element={<IndicatorForm />} />
            <Route path="/project/:projectId/indicator/:indicatorId/assign" element={<AssignUser />} />
            <Route path="/project/:projectId/indicator/:indicatorId/config" element={<WorkingConfig />} />
            <Route path="/project/:projectId/indicator/:indicatorId/userform" element={<Userform />}/>
            <Route path="/form-fill/:formId" element={<FormFill />} />
            <Route path="/extra-details/:assignmentId" element={<ExtraDetails />} />
            <Route index element={<Navigate to="/config/user" />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
