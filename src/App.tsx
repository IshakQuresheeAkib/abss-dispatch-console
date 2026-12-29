import { useEffect } from 'react';
import { Box, CircularProgress, Paper, Typography } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { RouteGuard } from './components/RouteGuard';
import { useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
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

function AdminPlaceholder() {
  return (
    <AppShell title="DispatchFlow Console">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Admin Dispatch Dashboard
        </Typography>
        <Typography color="text.secondary">
          Dispatch queue, route assignments, and shipment management are ready to load here.
        </Typography>
      </Paper>
    </AppShell>
  );
}

function WorkspacePlaceholder() {
  return (
    <AppShell title="Driver Workspace">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Driver Delivery Route
        </Typography>
        <Typography color="text.secondary">
          Your assigned delivery stops and route checklist will appear here.
        </Typography>
      </Paper>
    </AppShell>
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
              <WorkspacePlaceholder />
            </RouteGuard>
          }
        />
        <Route
          path="/admin"
          element={
            <RouteGuard allowedRole="admin">
              <AdminPlaceholder />
            </RouteGuard>
          }
        />
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
