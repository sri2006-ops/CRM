import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

import CEODashboard from './pages/Dashboards/CEODashboard';
import ManagerDashboard from './pages/Dashboards/ManagerDashboard';
import SalespersonDashboard from './pages/Dashboards/SalespersonDashboard';
import LeadList from './pages/Leads/LeadList';
import LeadDetails from './pages/Leads/LeadDetails';
import Employees from './pages/Dashboards/Employees';
import EmployeeLeads from './pages/Dashboards/EmployeeLeads';
import Followups from './pages/Followups';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

import Loader from './components/common/Loader';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return (
        <div className="min-h-screen bg-primary-bg flex items-center justify-center">
            <Loader />
        </div>
    );

    if (!user) return <Navigate to="/login" />;
    
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" />;
    }

    return children;
};

const App = () => {
    return (
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <AuthProvider>
                <Toaster 
                    position="top-right" 
                    containerStyle={{ zIndex: 99999 }}
                    toastOptions={{
                        style: {
                            background: '#420D4B',
                            color: '#fff',
                            border: '1px solid rgba(255,255,255,0.1)',
                            backdropFilter: 'blur(10px)',
                        }
                    }} 
                />
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    
                    <Route path="/ceo-dashboard" element={
                        <ProtectedRoute allowedRoles={['CEO']}>
                            <CEODashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/manager-dashboard" element={
                        <ProtectedRoute allowedRoles={['SALES_MANAGER']}>
                            <ManagerDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/salesperson-dashboard" element={
                        <ProtectedRoute allowedRoles={['SALESPERSON']}>
                            <SalespersonDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/leads" element={
                        <ProtectedRoute>
                            <LeadList />
                        </ProtectedRoute>
                    } />
                    <Route path="/leads/:id" element={
                        <ProtectedRoute>
                            <LeadDetails />
                        </ProtectedRoute>
                    } />
                    <Route path="/team" element={
                        <ProtectedRoute allowedRoles={['CEO', 'SALES_MANAGER']}>
                            <Employees />
                        </ProtectedRoute>
                    } />
                    <Route path="/team/:id" element={
                        <ProtectedRoute allowedRoles={['CEO', 'SALES_MANAGER']}>
                            <EmployeeLeads />
                        </ProtectedRoute>
                    } />
                    <Route path="/followups" element={
                        <ProtectedRoute>
                            <Followups />
                        </ProtectedRoute>
                    } />
                    <Route path="/reports" element={
                        <ProtectedRoute allowedRoles={['CEO', 'SALES_MANAGER']}>
                            <Reports />
                        </ProtectedRoute>
                    } />
                    <Route path="/settings" element={
                        <ProtectedRoute>
                            <Settings />
                        </ProtectedRoute>
                    } />
                </Routes>
            </AuthProvider>
        </GoogleOAuthProvider>
    );
};

export default App;
