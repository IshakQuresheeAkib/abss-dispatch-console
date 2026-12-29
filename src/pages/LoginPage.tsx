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
import { MONO_FONT, PALETTE } from '../theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROUTE_PREVIEW_STOPS = [
  {
    seq: '01',
    trackingId: 'TRK-1001',
    recipient: 'Emily Johnson',
    zone: 'Phoenix 85001',
    status: 'Delivered',
    dot: '#4ADE80',
    cod: '$224.00',
  },
  {
    seq: '02',
    trackingId: 'TRK-1002',
    recipient: 'Michael Williams',
    zone: 'Austin 73301',
    status: 'Out for Delivery',
    dot: '#F97316',
    cod: '$96.00',
  },
  {
    seq: '03',
    trackingId: 'TRK-1004',
    recipient: 'James Davis',
    zone: 'Seattle 98101',
    status: 'Queued',
    dot: '#A8A29E',
    cod: '$300.00',
  },
] as const;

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
          bgcolor: PALETTE.canvas,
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
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
        bgcolor: PALETTE.canvas,
      }}
    >
      {/* Left editorial dispatch manifest surface (desktop) */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          bgcolor: '#181715',
          color: '#F5F4F0',
          p: { md: 5, lg: 7 },
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <BrandMark />
          <Typography
            variant="subtitle1"
            sx={{ color: '#F5F4F0', fontWeight: 600 }}
          >
            DispatchFlow Console
          </Typography>
        </Stack>

        <Box sx={{ maxWidth: 520, my: 'auto', py: 4 }}>
          <Typography
            variant="h4"
            sx={{
              color: '#F5F4F0',
              fontSize: { md: '2rem', lg: '2.35rem' },
              lineHeight: 1.15,
              mb: 2,
            }}
          >
            Assign parcels and sequence last-mile delivery routes
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: '#A8A29E', maxWidth: 440, mb: 4 }}
          >
            Dispatch managers control the master shipment queue while drivers
            reorder stops, inspect cart manifests, and log delivery outcomes on
            one shared live store.
          </Typography>

          {/* Signature route-line waybill preview */}
          <Box
            sx={{
              p: 2.5,
              borderRadius: '12px',
              bgcolor: '#211F1C',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2, pb: 1.5, borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}
            >
              <Typography
                variant="caption"
                sx={{ fontFamily: MONO_FONT, color: '#D6D3D1' }}
              >
                Route manifest preview
              </Typography>
              <Typography
                variant="caption"
                sx={{ fontFamily: MONO_FONT, color: '#A8A29E' }}
              >
                3 stops · COD $620.00
              </Typography>
            </Stack>

            <Stack spacing={0}>
              {ROUTE_PREVIEW_STOPS.map((stop, idx) => (
                <Box
                  key={stop.trackingId}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '28px 1fr auto',
                    gap: 1.5,
                    alignItems: 'center',
                    position: 'relative',
                    py: 1.25,
                  }}
                >
                  {/* Route spine connector */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      position: 'relative',
                      alignSelf: 'stretch',
                      justifyContent: 'center',
                    }}
                  >
                    {idx > 0 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -8,
                          bottom: '50%',
                          width: 0,
                          borderLeft: '1px dashed rgba(255, 255, 255, 0.22)',
                        }}
                      />
                    )}
                    {idx < ROUTE_PREVIEW_STOPS.length - 1 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '50%',
                          bottom: -8,
                          width: 0,
                          borderLeft: '1px dashed rgba(255, 255, 255, 0.22)',
                        }}
                      />
                    )}
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        bgcolor: idx === 1 ? PALETTE.accent : '#2C2925',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: MONO_FONT,
                        fontSize: '0.7rem',
                        color: '#F5F4F0',
                        zIndex: 1,
                      }}
                    >
                      {stop.seq}
                    </Box>
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: MONO_FONT,
                          color: '#F5F4F0',
                          fontWeight: 500,
                        }}
                      >
                        {stop.trackingId}
                      </Typography>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{ color: '#D6D3D1', fontSize: '0.84rem' }}
                      >
                        {stop.recipient}
                      </Typography>
                    </Stack>
                    <Typography
                      variant="caption"
                      sx={{ color: '#A8A29E', display: 'block' }}
                    >
                      {stop.zone}
                    </Typography>
                  </Box>

                  <Stack alignItems="flex-end" spacing={0.25}>
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: MONO_FONT,
                        fontVariantNumeric: 'tabular-nums',
                        color: '#F5F4F0',
                      }}
                    >
                      {stop.cod}
                    </Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          bgcolor: stop.dot,
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ color: '#A8A29E', fontSize: '0.7rem' }}
                      >
                        {stop.status}
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Box>
        </Box>

        <Typography
          variant="caption"
          sx={{ fontFamily: MONO_FONT, color: '#78716C' }}
        >
          ABSS Logistics Operations · React + Material UI + Redux Toolkit
        </Typography>
      </Box>

      {/* Right sign-in panel */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          py: { xs: 3, sm: 5 },
          bgcolor: PALETTE.canvas,
        }}
      >
        <Paper
          sx={{
            width: '100%',
            maxWidth: 420,
            p: { xs: 3, sm: 4 },
            borderRadius: '14px',
            bgcolor: PALETTE.surface,
            boxShadow: '0 1px 2px rgba(24, 23, 21, 0.04)',
          }}
        >
          <Stack spacing={3}>
            <Stack spacing={1}>
              <Stack
                direction="row"
                spacing={1.25}
                alignItems="center"
                sx={{ display: { xs: 'flex', md: 'none' }, mb: 0.5 }}
              >
                <BrandMark />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  DispatchFlow Console
                </Typography>
              </Stack>

              <Typography variant="h5" component="h1" sx={{ color: PALETTE.inkPrimary }}>
                Sign in to DispatchFlow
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
              <Alert severity="error" onClose={clearError}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  id="login-email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  size="medium"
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
                  size="medium"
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
                Demo accounts
              </Typography>
            </Divider>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                type="button"
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => fillDemoAccount('admin')}
                sx={{
                  py: 1,
                  px: 1.5,
                  justifyContent: 'center',
                  fontSize: '0.8125rem',
                }}
              >
                Fill Admin Demo
              </Button>
              <Button
                type="button"
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => fillDemoAccount('driver')}
                sx={{
                  py: 1,
                  px: 1.5,
                  justifyContent: 'center',
                  fontSize: '0.8125rem',
                }}
              >
                Fill Driver Demo
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
