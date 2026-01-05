import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from './pages/Landing';
import { Pricing } from './pages/Pricing';
import { Login } from './pages/Login';
import { DashboardLayout } from './pages/dashboard/DashboardLayout';
import { Overview } from './pages/dashboard/Overview';
import { Subscriptions } from './pages/dashboard/Subscriptions';
import { APIKeys } from './pages/dashboard/APIKeys';
import { LivePreview } from './pages/dashboard/LivePreview';
import { Playground } from './pages/dashboard/Playground';
import { Usage } from './pages/dashboard/Usage';
import { Logs } from './pages/dashboard/Logs';
import { Billing } from './pages/dashboard/Billing';
import { Settings } from './pages/dashboard/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/login" element={<Login />} />

        {/* Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="api-keys" element={<APIKeys />} />
          <Route path="live-preview" element={<LivePreview />} />
          <Route path="playground" element={<Playground />} />
          <Route path="usage" element={<Usage />} />
          <Route path="logs" element={<Logs />} />
          <Route path="billing" element={<Billing />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
