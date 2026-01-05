// Main Application Entry
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import LandingPage from './pages/LandingPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import PlansPage from './pages/dashboard/SubscriptionsPage';
import APIKeysPage from './pages/dashboard/APIKeysPage';
import LivePreviewPage from './pages/dashboard/LivePreviewPage';
import PlaygroundPage from './pages/dashboard/PlaygroundPage';
import UsagePage from './pages/dashboard/UsagePage';
import LogsPage from './pages/dashboard/LogsPage';
import BillingPage from './pages/dashboard/BillingPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import ConfirmPaymentPage from './pages/dashboard/ConfirmPaymentPage';
import DocsPage from './pages/DocsPage';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminLogsPage from './pages/admin/AdminLogsPage';
import { RequireAuth } from './components/RequireAuth';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/dashboard" element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }>
          <Route index element={<OverviewPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="keys" element={<APIKeysPage />} />
          <Route path="live" element={<LivePreviewPage />} />
          <Route path="playground" element={<PlaygroundPage />} />
          <Route path="usage" element={<UsagePage />} />
          <Route path="logs" element={<LogsPage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="billing/confirm" element={<ConfirmPaymentPage />} />
          <Route path="settings" element={<SettingsPage />} />

          {/* Admin Routes moved to separate Layout */}
          <Route path="admin/*" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* Admin Panel Layout */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="logs" element={<AdminLogsPage />} />
        </Route>
      </Routes>
    </BrowserRouter >
  );
}

export default App;
