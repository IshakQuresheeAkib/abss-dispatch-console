import { useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RouteGuard } from './components/RouteGuard';
import { useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { useAppDispatch } from './store';
import { seedShipmentsIfEmpty } from './store/shipmentsSlice';

function FallbackRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress aria-label="Loading session" />
      </Box>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <Navigate
      to={user.role === 'admin' ? '/admin' : '/workspace'}
      replace
    />
  );
}

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(seedShipmentsIfEmpty());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/workspace"
          element={
            <RouteGuard allowedRole="user">
              <WorkspacePage />
            </RouteGuard>
          }
        />
        <Route
          path="/admin"
          element={
            <RouteGuard allowedRole="admin">
              <AdminPage />
            </RouteGuard>
          }
        />
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
