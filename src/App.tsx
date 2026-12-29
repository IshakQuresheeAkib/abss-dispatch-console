import { lazy, Suspense, useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RouteGuard } from './components/RouteGuard';
import { useAuth } from './context/AuthContext';
import { useAppDispatch } from './store';
import { seedShipmentsIfEmpty } from './store/shipmentsSlice';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const WorkspacePage = lazy(() =>
  import('./pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage })),
);

function RouteLoader() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CircularProgress size={28} aria-label="Loading view" />
    </Box>
  );
}

function FallbackRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return <RouteLoader />;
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
      <Suspense fallback={<RouteLoader />}>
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
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
