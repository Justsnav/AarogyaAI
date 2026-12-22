import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

// Layouts & Guards
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute, RoleGuard } from './routes/RouteGuards';

// Pages
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';

// Patient Pages
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { GenomicVault } from './pages/patient/GenomicVault';
import { CartPage } from './pages/patient/CartPage';
import { MedicineShopping } from './pages/patient/MedicineShopping';
import { PrescriptionsPage } from './pages/patient/PrescriptionsPage';
import { AppointmentsPage } from './pages/patient/AppointmentsPage';
import { SafetyHistoryPage } from './pages/patient/SafetyHistoryPage';
import { MlPrecisionLab } from './pages/patient/MlPrecisionLab';

// Doctor Pages
import { DoctorDashboard } from './pages/doctor/DoctorDashboard';
import { PatientCohort } from './pages/doctor/PatientCohort';
import { RxCreator } from './pages/doctor/RxCreator';
import { GenomicReports } from './pages/doctor/GenomicReports';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminAuditLogs } from './pages/admin/AdminAuditLogs';
import { AdminGeneDatabase } from './pages/admin/AdminGeneDatabase';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes Wrapper */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                {/* Default Dashboard Redirection */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<PatientDashboard />} />

                {/* Patient Routes */}
                <Route path="/ml-lab" element={<MlPrecisionLab />} />
                <Route path="/genomic-vault" element={<GenomicVault />} />
                <Route path="/medicine-shopping" element={<MedicineShopping />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/prescriptions" element={<PrescriptionsPage />} />
                <Route path="/appointments" element={<AppointmentsPage />} />
                <Route path="/safety-history" element={<SafetyHistoryPage />} />

                {/* Doctor Portal Routes */}
                <Route element={<RoleGuard allowedRoles={['DOCTOR', 'ADMIN']} />}>
                  <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
                  <Route path="/doctor/patients" element={<PatientCohort />} />
                  <Route path="/doctor/prescriptions/new" element={<RxCreator />} />
                  <Route path="/doctor/prescriptions" element={<PrescriptionsPage />} />
                  <Route path="/doctor/reports" element={<GenomicReports />} />
                </Route>

                {/* Admin Portal Routes */}
                <Route element={<RoleGuard allowedRoles={['ADMIN']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<AdminUsers />} />
                  <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
                  <Route path="/admin/pgx-database" element={<AdminGeneDatabase />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
