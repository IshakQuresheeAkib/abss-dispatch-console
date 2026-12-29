import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import type { AuthUser } from '../types/shipment';
import { RouteGuard } from './RouteGuard';

function makeAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    user: null,
    loading: false,
    error: null,
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    clearError: vi.fn(),
    ...overrides,
  };
}

function renderWithRoutes(initialPath: string, authValue: AuthContextValue) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/workspace"
            element={
              <RouteGuard allowedRole="user">
                <div>Driver Workspace</div>
              </RouteGuard>
            }
          />
          <Route
            path="/admin"
            element={
              <RouteGuard allowedRole="admin">
                <div>Admin Dispatch Console</div>
              </RouteGuard>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('RouteGuard', () => {
  it('redirects unauthenticated visitor accessing /admin to /login', () => {
    renderWithRoutes('/admin', makeAuthValue({ user: null, loading: false }));

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Admin Dispatch Console')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated visitor accessing /workspace to /login', () => {
    renderWithRoutes('/workspace', makeAuthValue({ user: null, loading: false }));

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Driver Workspace')).not.toBeInTheDocument();
  });

  it('redirects normal user (role: user) accessing /admin to /workspace', () => {
    const driverUser: AuthUser = {
      uid: 'driver-1',
      email: 'driver@dispatch.demo',
      role: 'user',
    };

    renderWithRoutes('/admin', makeAuthValue({ user: driverUser, loading: false }));

    expect(screen.getByText('Driver Workspace')).toBeInTheDocument();
    expect(screen.queryByText('Admin Dispatch Console')).not.toBeInTheDocument();
  });

  it('renders protected content for admin accessing /admin', () => {
    const adminUser: AuthUser = {
      uid: 'admin-1',
      email: 'admin@dispatch.demo',
      role: 'admin',
    };

    renderWithRoutes('/admin', makeAuthValue({ user: adminUser, loading: false }));

    expect(screen.getByText('Admin Dispatch Console')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  it('redirects admin accessing /workspace to /admin', () => {
    const adminUser: AuthUser = {
      uid: 'admin-1',
      email: 'admin@dispatch.demo',
      role: 'admin',
    };

    renderWithRoutes('/workspace', makeAuthValue({ user: adminUser, loading: false }));

    expect(screen.getByText('Admin Dispatch Console')).toBeInTheDocument();
    expect(screen.queryByText('Driver Workspace')).not.toBeInTheDocument();
  });

  it('renders a loading indicator while auth state is loading', () => {
    renderWithRoutes('/admin', makeAuthValue({ user: null, loading: true }));

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
    expect(screen.queryByText('Admin Dispatch Console')).not.toBeInTheDocument();
  });
});
