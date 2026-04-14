import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

import Home from '../pages/Home';
import Cases from '../pages/Cases';
import CaseDetail from '../pages/CaseDetail';
import Games from '../pages/Games';
import Coinflip from '../pages/games/Coinflip';
import Crash from '../pages/games/Crash';
import Jackpot from '../pages/games/Jackpot';
import Giveaways from '../pages/Giveaways';
import Top from '../pages/Top';
import Profile from '../pages/Profile';
import Inventory from '../pages/Inventory';
import History from '../pages/History';
import Affiliate from '../pages/Affiliate';
import Login from '../pages/Login';
import AuthCallback from '../pages/AuthCallback';
import AdminDashboard from '../pages/admin/Dashboard';
import AdminUsers from '../pages/admin/Users';
import AdminCases from '../pages/admin/Cases';
import AdminWithdrawals from '../pages/admin/Withdrawals';
import NotFound from '../pages/NotFound';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cases" element={<Cases />} />
      <Route path="/cases/:slug" element={<CaseDetail />} />
      <Route path="/games" element={<Games />} />
      <Route path="/games/coinflip" element={<Coinflip />} />
      <Route path="/games/crash" element={<Crash />} />
      <Route path="/games/jackpot" element={<Jackpot />} />
      <Route path="/giveaways" element={<Giveaways />} />
      <Route path="/top" element={<Top />} />
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/inventory"
        element={
          <ProtectedRoute>
            <Inventory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        }
      />
      <Route
        path="/affiliate"
        element={
          <ProtectedRoute>
            <Affiliate />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <AdminUsers />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/cases"
        element={
          <AdminRoute>
            <AdminCases />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/withdrawals"
        element={
          <AdminRoute>
            <AdminWithdrawals />
          </AdminRoute>
        }
      />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
