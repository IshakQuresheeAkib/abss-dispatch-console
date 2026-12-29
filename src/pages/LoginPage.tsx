import { useState, type FormEvent } from 'react';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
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
import { DEMO_ACCOUNTS, isFirebaseConfigured } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { user, loading, error, signIn, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user && !loading) {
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
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
        py: 4,
      }}
    >
      <Paper
        sx={{
          width: '100%',
          maxWidth: 440,
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
        }}
      >
        <Stack spacing={3}>
          <Stack spacing={1} alignItems="center" textAlign="center">
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LocalShippingIcon fontSize="medium" />
            </Box>
            <Typography variant="h5" component="h1">
              DispatchFlow Console
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to manage delivery routes or complete assigned stops.
            </Typography>
          </Stack>

          {!isFirebaseConfigured && (
            <Alert severity="warning">
              Firebase is not configured. Copy <code>.env.example</code> to{' '}
              <code>.env</code> and add your Firebase keys.
            </Alert>
          )}

          {error && (
            <Alert severity="error" onClose={clearError}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.25}>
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
                size="large"
                fullWidth
                disabled={submitting}
                startIcon={
                  submitting ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : undefined
                }
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </Stack>
          </Box>

          <Divider>
            <Typography variant="caption" color="text.secondary">
              Quick Demo Credentials
            </Typography>
          </Divider>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              type="button"
              variant="outlined"
              fullWidth
              onClick={() => fillDemoAccount('admin')}
            >
              Fill Admin Demo
            </Button>
            <Button
              type="button"
              variant="outlined"
              color="secondary"
              fullWidth
              onClick={() => fillDemoAccount('driver')}
            >
              Fill Driver Demo
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
