import { describe, expect, it } from 'vitest';
import {
  auth,
  DEFAULT_DRIVER_ID,
  DEMO_ACCOUNTS,
  getRoleForEmail,
  isFirebaseConfigured,
} from './firebase';

describe('firebase config and role helper', () => {
  it('maps admin email case-insensitively to admin role', () => {
    expect(getRoleForEmail('admin@dispatch.demo')).toBe('admin');
    expect(getRoleForEmail('ADMIN@DISPATCH.DEMO')).toBe('admin');
  });

  it('maps non-admin, driver, null, and undefined emails to user role', () => {
    expect(getRoleForEmail('driver@dispatch.demo')).toBe('user');
    expect(getRoleForEmail('someone@other.com')).toBe('user');
    expect(getRoleForEmail(null)).toBe('user');
    expect(getRoleForEmail(undefined)).toBe('user');
  });

  it('exposes demo account credentials and default driver id', () => {
    expect(DEMO_ACCOUNTS.admin.email).toBe('admin@dispatch.demo');
    expect(DEMO_ACCOUNTS.admin.role).toBe('admin');
    expect(DEMO_ACCOUNTS.driver.email).toBe('driver@dispatch.demo');
    expect(DEMO_ACCOUNTS.driver.role).toBe('user');
    expect(DEFAULT_DRIVER_ID).toBe('driver@dispatch.demo');
  });

  it('guards Firebase initialization when env vars are missing', () => {
    expect(isFirebaseConfigured).toBe(false);
    expect(auth).toBeNull();
  });
});
