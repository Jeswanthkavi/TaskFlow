import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CalendarClock, CheckCircle2, ListTodo, Settings } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PlaceholderPage from './pages/PlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/tasks"
                element={
                  <PlaceholderPage
                    icon={ListTodo}
                    title="My Tasks"
                    description="Create, filter, search, and manage all your tasks."
                  />
                }
              />
              <Route
                path="/upcoming"
                element={
                  <PlaceholderPage
                    icon={CalendarClock}
                    title="Upcoming"
                    description="Tasks ordered by approaching deadlines."
                  />
                }
              />
              <Route
                path="/completed"
                element={
                  <PlaceholderPage
                    icon={CheckCircle2}
                    title="Completed"
                    description="Review tasks you have finished."
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <PlaceholderPage
                    icon={Settings}
                    title="Settings"
                    description="Manage your TaskFlow account and preferences."
                  />
                }
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
