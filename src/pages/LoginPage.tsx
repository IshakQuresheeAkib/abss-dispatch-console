import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Navigate } from 'react-router-dom';
import { BrandMark } from '../components/AppShell';
import { DEMO_ACCOUNTS, isFirebaseConfigured } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import { MONO_FONT, MOTION } from '../theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { user, loading, error, signIn, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
        }}
      >
        <CircularProgress size={28} aria-label="Checking session" />
      </Box>
    );
  }

  if (user) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/workspace'}
        replace
      />
    );
  }

  const validate = (): boolean => {
    const trimmedEmail = email.trim();
    let valid = true;

    if (!trimmedEmail) {
      setEmailError('Email is required');
      valid = false;
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Enter a valid email address');
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!password) {
      setPasswordError('Password is required');
      valid = false;
    } else {
      setPasswordError(null);
    }

    return valid;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (account: 'admin' | 'driver') => {
    setEmail(DEMO_ACCOUNTS[account].email);
    setPassword(DEMO_ACCOUNTS[account].password);
    setEmailError(null);
    setPasswordError(null);
    clearError();
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, sm: 3 },
        py: 4,
        bgcolor: 'background.default',
      }}
    >
      <Paper
        sx={{
          width: '100%',
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          borderRadius: '14px',
          bgcolor: 'background.paper',
          boxShadow: '0 2px 10px rgba(24, 23, 21, 0.05)',
          transition: `opacity 260ms ${MOTION.easeOut}, transform 260ms ${MOTION.easeOut}`,
          '@starting-style': {
            opacity: 0,
            transform: 'translateY(8px) scale(0.985)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'opacity 160ms ease',
            '@starting-style': {
              opacity: 0,
              transform: 'none',
            },
          },
        }}
      >
        <Stack spacing={3}>
          <Stack spacing={1}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <BrandMark />
              <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                DispatchFlow Console
              </Typography>
            </Stack>

            <Typography variant="h5" component="h1" sx={{ pt: 0.5 }}>
              Sign in
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Access the dispatch manager console or your assigned driver route
            </Typography>
          </Stack>

          {!isFirebaseConfigured && (
            <Alert severity="warning">
              Firebase is not configured. Copy <code>.env.example</code> to{' '}
              <code>.env</code> and add your Firebase keys.
            </Alert>
          )}

          {error && (
            <Alert
              severity="error"
              onClose={clearError}
              sx={{
                transition: `opacity 180ms ${MOTION.easeOut}, transform 180ms ${MOTION.easeOut}`,
                '@starting-style': {
                  opacity: 0,
                  transform: 'translateY(-4px)',
                },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'opacity 140ms ease',
                  '@starting-style': {
                    opacity: 0,
                    transform: 'none',
                  },
                },
              }}
            >
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={1.5}>
              <TextField
                id="login-email"
                label="Email"
                type="email"
                autoComplete="email"
                fullWidth
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (emailError) setEmailError(null);
                  if (error) clearError();
                }}
                error={Boolean(emailError)}
                helperText={emailError ?? ' '}
              />

              <TextField
                id="login-password"
                label="Password"
                type="password"
                autoComplete="current-password"
                fullWidth
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (passwordError) setPasswordError(null);
                  if (error) clearError();
                }}
                error={Boolean(passwordError)}
                helperText={passwordError ?? ' '}
              />

              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                disabled={submitting}
                startIcon={
                  submitting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : undefined
                }
                sx={{ height: 44 }}
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </Stack>
          </Box>

          <Divider>
            <Typography variant="caption" color="text.secondary">
              Demo credentials
            </Typography>
          </Divider>

          <Stack spacing={1.5}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                type="button"
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => fillDemoAccount('admin')}
                sx={{ py: 1, fontSize: '0.8125rem' }}
              >
                Fill Admin Demo
              </Button>
              <Button
                type="button"
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => fillDemoAccount('driver')}
                sx={{ py: 1, fontSize: '0.8125rem' }}
              >
                Fill Driver Demo
              </Button>
            </Stack>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontFamily: MONO_FONT, textAlign: 'center', fontSize: '0.75rem' }}
            >
              {DEMO_ACCOUNTS.admin.email} · {DEMO_ACCOUNTS.driver.email}
            </Typography>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
