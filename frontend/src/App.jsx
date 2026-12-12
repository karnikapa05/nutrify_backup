import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { TrackProvider } from './context/TrackContext';
import AdminDashboard from './pages/AdminDashboard';
import FoodDetails from './pages/FoodDetails';
import Home from './pages/Home';
import Login from './pages/Login';
import Menu from './pages/Menu';
import Profile from './pages/Profile';
import Register from './pages/Register';
import TrackHistory from './pages/TrackHistory';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <TrackProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute requireAuth={false} allowedRole="user">
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/menu"
              element={
                <ProtectedRoute allowedRole="user">
                  <Menu />
                </ProtectedRoute>
              }
            />
            <Route
              path="/food/:id"
              element={
                <ProtectedRoute allowedRole="user">
                  <FoodDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track"
              element={
                <ProtectedRoute allowedRole="user">
                  <TrackHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowedRole="user">
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </TrackProvider>
    </AuthProvider>
  );
}
