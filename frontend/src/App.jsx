
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Servers from "./pages/Servers";
import Monitoring from "./pages/Monitoring";
import Alerts from "./pages/Alerts";
import ActivityLogs from "./pages/ActivityLogs";
import Analytics from "./pages/Analytics";
import "./App.css";

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={user ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
  path="/activity-logs"
  element={
    <ProtectedRoute>
      <ActivityLogs />
    </ProtectedRoute>
  }
/>

      <Route path="*" element={<Navigate to="/" replace />} />

      <Route
  path="/alerts"
  element={
    <ProtectedRoute>
      <Alerts />
    </ProtectedRoute>
  }
/>

      <Route
  path="/servers"
  element={
    <ProtectedRoute>
      <Servers />
    </ProtectedRoute>
  }
/>

<Route
  path="/analytics"
  element={
    <ProtectedRoute>
      <Analytics />
    </ProtectedRoute>
  }
/>

<Route
  path="/monitoring"
  element={
    <ProtectedRoute>
      <Monitoring />
    </ProtectedRoute>
  }
/>

    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
