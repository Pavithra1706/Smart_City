import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicOnly, RequireAuth, RequireRole, RoleRedirect } from './components/layout/guards.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import { ROLES } from './utils/constants.js';

import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ActivateAccountPage from './pages/auth/ActivateAccountPage.jsx';

import ProfilePage from './pages/shared/ProfilePage.jsx';
import ComplaintDetailPage from './pages/shared/ComplaintDetailPage.jsx';
import NotFoundPage from './pages/shared/NotFoundPage.jsx';

import CitizenDashboard from './pages/citizen/CitizenDashboard.jsx';
import CitizenComplaints from './pages/citizen/CitizenComplaints.jsx';
import NewComplaintPage from './pages/citizen/NewComplaintPage.jsx';

import OfficerDashboard from './pages/officer/OfficerDashboard.jsx';
import ManagerDashboard from './pages/manager/ManagerDashboard.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminComplaints from './pages/admin/AdminComplaints.jsx';
import DepartmentsPage from './pages/admin/DepartmentsPage.jsx';
import OfficersPage from './pages/admin/OfficersPage.jsx';
import ManagersPage from './pages/admin/ManagersPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Reachable whether or not someone is signed in (opened from the activation e-mail). */}
      <Route path="/activate-account" element={<ActivateAccountPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<RoleRedirect />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="complaints/:id" element={<ComplaintDetailPage />} />

          <Route element={<RequireRole roles={[ROLES.CITIZEN]} />}>
            <Route path="citizen" element={<CitizenDashboard />} />
            <Route path="citizen/complaints" element={<CitizenComplaints />} />
            <Route path="citizen/new" element={<NewComplaintPage />} />
          </Route>

          <Route element={<RequireRole roles={[ROLES.OFFICER]} />}>
            <Route path="officer" element={<OfficerDashboard />} />
          </Route>

          <Route element={<RequireRole roles={[ROLES.MANAGER]} />}>
            <Route path="manager" element={<ManagerDashboard />} />
          </Route>

          <Route element={<RequireRole roles={[ROLES.ADMIN]} />}>
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/complaints" element={<AdminComplaints />} />
            <Route path="admin/departments" element={<DepartmentsPage />} />
            <Route path="admin/officers" element={<OfficersPage />} />
            <Route path="admin/managers" element={<ManagersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
