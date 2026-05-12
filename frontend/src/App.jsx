import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout   from './components/layout/AppLayout';
import AdminLayout from './components/layout/AdminLayout';
import LoginPage     from './pages/LoginPage';
import RegisterPage  from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage    from './pages/EventsPage';
import ExpensesPage  from './pages/ExpensesPage';
import VendorsPage   from './pages/VendorsPage';
import AttendeesPage from './pages/AttendeesPage';
import TasksPage     from './pages/TasksPage';
import BudgetPage    from './pages/BudgetPage';
import LocationsPage from './pages/LocationsPage';
import ReportsPage   from './pages/ReportsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminEvents    from './pages/admin/AdminEvents';
import AdminReports   from './pages/admin/AdminReports';

function useRole() {
  const { user } = useAuth();
  return user?.role ?? null;
}

// Redirect after login based on role
function RoleRedirect() {
  const role = useRole();
  if (!role) return <Navigate to="/login" replace />;
  return <Navigate to={role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
}

// Only logged-in users
function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

// Only ADMIN
function AdminRoute({ children }) {
  const role = useRole();
  if (!role) return <Navigate to="/login" replace />;
  return role === 'ADMIN' ? children : <Navigate to="/dashboard" replace />;
}

// Only non-admin logged-in users
function OrganizerRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'ADMIN' ? <Navigate to="/admin/dashboard" replace /> : children;
}

// Public only (not logged in)
function PublicRoute({ children }) {
  const { user } = useAuth();
  if (!user) return children;
  return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Admin routes */}
          <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users"     element={<AdminUsers />} />
            <Route path="/admin/events"    element={<AdminEvents />} />
            <Route path="/admin/reports"   element={<AdminReports />} />
          </Route>

          {/* Organizer routes */}
          <Route element={<OrganizerRoute><AppLayout /></OrganizerRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/events"    element={<EventsPage />} />
            <Route path="/budget"    element={<BudgetPage />} />
            <Route path="/expenses"  element={<ExpensesPage />} />
            <Route path="/vendors"   element={<VendorsPage />} />
            <Route path="/attendees" element={<AttendeesPage />} />
            <Route path="/tasks"     element={<TasksPage />} />
            <Route path="/locations" element={<LocationsPage />} />
            <Route path="/reports"   element={<ReportsPage />} />
          </Route>

          <Route path="*" element={<PrivateRoute><RoleRedirect /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
