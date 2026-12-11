import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import useAuthStore from './store/authStore';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import EventEditor from './pages/EventEditor';
import PublicEvent from './pages/PublicEvent';
import Participants from './pages/Participants';
import { useTheme } from './components/ThemeProvider';
function AppRoutes() {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const { theme } = useTheme();
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  return (
    <>
      <Toaster richColors position="top-right" theme={theme} />
      <Routes>
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="/event/:slug" element={<PublicEvent />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/new" element={<EventEditor />} />
            <Route path="/events/:id/edit" element={<EventEditor />} />
            <Route path="/events/:id/participants" element={<Participants />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
