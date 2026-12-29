import type { ReactNode } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/shipment';

export interface RouteGuardProps {
  allowedRole: UserRole;
  children: ReactNode;
}

export function RouteGuard({ allowedRole, children }: RouteGuardProps) {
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
        <CircularProgress aria-label="Checking authentication" />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    const redirectTarget = user.role === 'admin' ? '/admin' : '/workspace';
    return <Navigate to={redirectTarget} replace />;
  }

  return <>{children}</>;
}
