import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DevisList from './pages/DevisList';
import DevisDetail from './pages/DevisDetail';
import FacturesList from './pages/FacturesList';
import FactureDetail from './pages/FactureDetail';
import TodoList from './pages/TodoList';
import Calendar from './pages/Calendar';
import Settings from './pages/Settings';
import Import from './pages/Import';

// Layout
import Layout from './components/Layout';

// Protected Route
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  const { loadUser, isAuthenticated } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />

          <Route path="devis" element={<DevisList />} />
          <Route path="devis/:id" element={<DevisDetail />} />

          <Route path="factures" element={<FacturesList />} />
          <Route path="factures/:id" element={<FactureDetail />} />

          <Route path="todo" element={<TodoList />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="import" element={<Import />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
