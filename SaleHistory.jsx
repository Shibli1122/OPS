import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';

import LoginPage from './pages/LoginPage.jsx';
import OwnerLayout from './pages/owner/OwnerLayout.jsx';
import Dashboard from './pages/owner/Dashboard.jsx';
import InventoryFrames from './pages/owner/InventoryFrames.jsx';
import InventoryLenses from './pages/owner/InventoryLenses.jsx';
import InventoryContactLenses from './pages/owner/InventoryContactLenses.jsx';
import Suppliers from './pages/owner/Suppliers.jsx';
import UsersManagement from './pages/owner/UsersManagement.jsx';
import Reports from './pages/owner/Reports.jsx';
import ShopSettings from './pages/owner/ShopSettings.jsx';

import WorkerLayout from './pages/worker/WorkerLayout.jsx';
import POS from './pages/worker/POS.jsx';
import StockCheck from './pages/worker/StockCheck.jsx';
import SaleHistory from './pages/worker/SaleHistory.jsx';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'owner' ? '/owner/dashboard' : '/worker/pos'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RootRedirect />} />

          {/* OWNER ROUTES */}
          <Route path="/owner" element={
            <ProtectedRoute allowedRoles={['owner']}><OwnerLayout /></ProtectedRoute>
          }>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="inventory/frames" element={<InventoryFrames />} />
            <Route path="inventory/lenses" element={<InventoryLenses />} />
            <Route path="inventory/contact-lenses" element={<InventoryContactLenses />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="users" element={<UsersManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<ShopSettings />} />
          </Route>

          {/* WORKER ROUTES */}
          <Route path="/worker" element={
            <ProtectedRoute allowedRoles={['worker','owner']}><WorkerLayout /></ProtectedRoute>
          }>
            <Route path="pos" element={<POS />} />
            <Route path="stock-check" element={<StockCheck />} />
            <Route path="history" element={<SaleHistory />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
