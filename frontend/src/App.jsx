import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './shared/layouts/MainLayout';
import AuthLayout from './shared/layouts/AuthLayout';
import LoginPage from './modules/auth/pages/LoginPage';
import RegisterPage from './modules/auth/pages/RegisterPage';
import DashboardPage from './modules/reports/pages/DashboardPage';
import SmartHome from './shared/components/SmartHome';
import { AuthProvider } from './modules/auth/context/AuthContext';
import { CatalogProvider } from './core/CatalogContext';
import { NotificationProvider } from './core/NotificationContext';
import ProtectedRoute from './shared/components/ProtectedRoute';
import AdminLayout from './modules/admin/layouts/AdminLayout';
import AdminDashboard from './modules/admin/pages/AdminDashboard';
import AreasPage from './modules/admin/pages/AreasPage';
import CategoriesPage from './modules/admin/pages/CategoriesPage';
import AdvancedCatalogsPage from './modules/admin/pages/AdvancedCatalogsPage';
import TicketsBoard from './modules/admin/pages/TicketsBoard';
import StaffPage from './modules/admin/pages/StaffPage';
import UsersPage from './modules/admin/pages/UsersPage';
import CreateReportPage from './modules/reports/pages/CreateReportPage';
import MyCasesPage from './modules/reports/pages/MyCasesPage';

function App() {
  return (
    <NotificationProvider>
    <AuthProvider>
      <CatalogProvider>
        <BrowserRouter>
        <Routes>
          {/* Rutas Públicas (Login, Registro) */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Rutas Privadas / Autenticadas */}
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<SmartHome />} />
            <Route path="reportar" element={<CreateReportPage />} />
            <Route path="mis-casos" element={<MyCasesPage />} />
          </Route>

          {/* Panel de Administrador y Catálogos */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="areas" element={<AreasPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="advanced-catalogs" element={<AdvancedCatalogsPage />} />
            <Route path="tickets" element={<TicketsBoard />} />
            <Route path="staff" element={<StaffPage />} />
            <Route path="users" element={<UsersPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </CatalogProvider>
    </AuthProvider>
    </NotificationProvider>
  );
}

export default App;
