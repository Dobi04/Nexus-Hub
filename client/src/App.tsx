import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/protected_route/ProtectedRoute";

import LoginPage    from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import NotFoundPage from "./pages/not_found/NotFoundPage";

import UserDashboard  from "./pages/user/UserDashboard";
import UserTeams      from "./pages/user/TeamPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage      from "./pages/admin/UsersPage";
import TeamDetailPage from "./pages/user/TeamDetailPage";
import ProjectDetailPage from "./pages/user/ProjectDetailPage";
import AdminTeamsPage from "./pages/admin/AdminTeamsPage";
import AdminTagsPage from "./pages/admin/AdminTagsPage";
import AdminAuditLogPage from "./pages/admin/AdminAuditLogPage";
import ProjectWatching from "./pages/user/ProjectWatching";
import TaskDetailPage from "./pages/user/TaskDetailPage";
import ProjectAssignedTasks from "./pages/user/ProjectAssignedTasks";
import MyProfilePage from "./pages/user/MyProfilePage";

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* User routes */}
      <Route path="/dashboard" element={<ProtectedRoute requiredRole="USER"><UserDashboard /></ProtectedRoute>} />
      <Route path="/teams"     element={<ProtectedRoute requiredRole="USER"><UserTeams /></ProtectedRoute>} />
      <Route path="/teams/:id" element={<ProtectedRoute requiredRole="USER"><TeamDetailPage /></ProtectedRoute>} />
      <Route path="/teams/:id/projects/:projectId" element={<ProtectedRoute requiredRole="USER"><ProjectDetailPage /></ProtectedRoute>} />
      <Route path="/projwatch" element={<ProtectedRoute requiredRole="USER"><ProjectWatching /></ProtectedRoute>} />
      <Route path="/task/:id" element={<ProtectedRoute requiredRole="USER"><TaskDetailPage /></ProtectedRoute>} />
      <Route path="/projtasks" element={<ProtectedRoute requiredRole="USER"><ProjectAssignedTasks /></ProtectedRoute>} />
      <Route path="/myprofile" element={<ProtectedRoute requiredRole="USER"><MyProfilePage /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin"       element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requiredRole="ADMIN"><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/teams" element={<ProtectedRoute requiredRole="ADMIN"><AdminTeamsPage /></ProtectedRoute>} />
      <Route path="/admin/tags" element={<ProtectedRoute requiredRole="ADMIN"><AdminTagsPage /></ProtectedRoute>} />
      <Route path="/admin/audit" element={<ProtectedRoute requiredRole="ADMIN"><AdminAuditLogPage /></ProtectedRoute>} />

      <Route path="/"    element={<Navigate to="/login" replace />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*"    element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
