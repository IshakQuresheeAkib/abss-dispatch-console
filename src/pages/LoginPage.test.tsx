import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_ACCOUNTS } from '../config/firebase';
import { AuthContext, type AuthContextValue } from '../context/AuthContext';
import { LoginPage } from './LoginPage';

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

function renderLoginPage(authValue: AuthContextValue) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<div>Admin Home</div>} />
          <Route path="/workspace" element={<div>Driver Home</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('LoginPage', () => {
  it('fills admin demo credentials when clicking Fill Admin Demo', async () => {
    const user = userEvent.setup();
    renderLoginPage(makeAuthValue());

    await user.click(screen.getByRole('button', { name: /fill admin demo/i }));

    expect(screen.getByLabelText(/email/i)).toHaveValue(DEMO_ACCOUNTS.admin.email);
    expect(screen.getByLabelText(/password/i)).toHaveValue(DEMO_ACCOUNTS.admin.password);
  });

  it('fills driver demo credentials when clicking Fill Driver Demo', async () => {
    const user = userEvent.setup();
    renderLoginPage(makeAuthValue());

    await user.click(screen.getByRole('button', { name: /fill driver demo/i }));

    expect(screen.getByLabelText(/email/i)).toHaveValue(DEMO_ACCOUNTS.driver.email);
    expect(screen.getByLabelText(/password/i)).toHaveValue(DEMO_ACCOUNTS.driver.password);
  });

  it('displays inline validation errors on email and password when submitting empty form', async () => {
    const user = userEvent.setup();
    const signIn = vi.fn().mockResolvedValue(undefined);
    renderLoginPage(makeAuthValue({ signIn }));

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('displays MUI Alert when auth context has an error string', () => {
    renderLoginPage(makeAuthValue({ error: 'Invalid email or password.' }));

    const alerts = screen.getAllByRole('alert');
    expect(alerts.some((el) => /invalid email or password/i.test(el.textContent ?? ''))).toBe(true);
  });

  it('calls signIn with trimmed email and password on valid submit', async () => {
    const user = userEvent.setup();
    const signIn = vi.fn().mockResolvedValue(undefined);
    renderLoginPage(makeAuthValue({ signIn }));

    await user.click(screen.getByRole('button', { name: /fill admin demo/i }));
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(signIn).toHaveBeenCalledTimes(1);
    expect(signIn).toHaveBeenCalledWith(
      DEMO_ACCOUNTS.admin.email,
      DEMO_ACCOUNTS.admin.password
    );
  });

  it('redirects immediately to /admin when an admin user is already authenticated', () => {
    renderLoginPage(
      makeAuthValue({
        user: { uid: 'admin-1', email: DEMO_ACCOUNTS.admin.email, role: 'admin' },
        loading: false,
      })
    );

    expect(screen.getByText('Admin Home')).toBeInTheDocument();
  });
});
