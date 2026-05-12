import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage    from './pages/EventsPage';
import ExpensesPage  from './pages/ExpensesPage';
import VendorsPage   from './pages/VendorsPage';
import AttendeesPage from './pages/AttendeesPage';
import TasksPage     from './pages/TasksPage';
import BudgetPage    from './pages/BudgetPage';
import LocationsPage  from './pages/LocationsPage';
import ReportsPage   from './pages/ReportsPage';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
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

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
