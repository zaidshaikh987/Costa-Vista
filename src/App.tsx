import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store';
import { MainLayout } from './layouts/MainLayout';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { LeadManagement } from './pages/LeadManagement';
import { LeadPipeline } from './pages/LeadPipeline';
import { LeadDetail } from './pages/LeadDetail';
import { Customers } from './pages/Customers';
import { FollowUps } from './pages/FollowUps';
import { ActivityLog } from './pages/ActivityLog';
import { UsersRoles } from './pages/UsersRoles';
import { Settings } from './pages/Settings';
import { PlaceholderPage } from './pages/PlaceholderPage';

export const App: React.FC = () => {
  const { isAuthenticated } = useStore();

  return (
    <Routes>
      {/* Public Login Route */}
      <Route
        path="/login"
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />}
      />

      {/* Protected Main Application Routes */}
      <Route
        element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />}
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<LeadManagement />} />
        <Route path="/leads/:id" element={<LeadDetail />} />
        <Route path="/pipeline" element={<LeadPipeline />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/follow-ups" element={<FollowUps />} />
        <Route path="/activity" element={<ActivityLog />} />
        <Route path="/users" element={<UsersRoles />} />
        <Route path="/settings" element={<Settings />} />

        {/* Phase 2 Architecture Placeholders */}
        <Route path="/analytics" element={<PlaceholderPage />} />
        <Route path="/applications" element={<PlaceholderPage />} />
        <Route path="/lenders" element={<PlaceholderPage />} />
        <Route path="/documents" element={<PlaceholderPage />} />
        <Route path="/disbursements" element={<PlaceholderPage />} />
        <Route path="/commissions" element={<PlaceholderPage />} />
        <Route path="/payouts" element={<PlaceholderPage />} />
        <Route path="/partners" element={<PlaceholderPage />} />
        <Route path="/attendance" element={<PlaceholderPage />} />
        <Route path="/call-logs" element={<PlaceholderPage />} />
        <Route path="/reports" element={<PlaceholderPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
