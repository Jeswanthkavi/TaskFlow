import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LogOut, CheckSquare } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';

const AuthenticatedPlaceholder = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <CheckSquare className="h-4 w-4" />
          </div>
          <span className="text-lg font-bold text-slate-900">TaskFlow</span>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Signed in as {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{user?.email}</p>
          <p className="mt-4 text-xs text-slate-500">
            Phase 4 authentication shell verified. Dashboard and task management views will be added in Phases 5–6.
          </p>
        </div>
      </main>
    </div>
  );
};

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
            <Route path="/dashboard" element={<AuthenticatedPlaceholder />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
