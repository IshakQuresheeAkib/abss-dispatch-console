import { useState, type ReactNode } from 'react';
import LogoutIcon from '@mui/icons-material/Logout';
import {
  AppBar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MONO_FONT, PALETTE } from '../theme';

export interface AppShellProps {
  title: string;
  children: ReactNode;
}

export function BrandMark() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: 28,
        height: 28,
        borderRadius: '6px',
        bgcolor: PALETTE.accent,
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <circle cx="4" cy="4" r="2" fill="currentColor" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <path
          d="M6 4H10.5C11.3284 4 12 4.67157 12 5.5V10"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </Box>
  );
}

export function AppShell({ title, children }: AppShellProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const roleLabel =
    user?.role === 'admin' ? 'Admin: Dispatch Manager' : 'Driver';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: PALETTE.surface,
          color: PALETTE.inkPrimary,
          border: 'none',
          borderBottom: `1px solid ${PALETTE.hairline}`,
        }}
      >
        <Container maxWidth="xl" disableGutters sx={{ px: { xs: 2, sm: 3 } }}>
          <Toolbar
            disableGutters
            sx={{ gap: 2, minHeight: { xs: 56, sm: 60 } }}
          >
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              sx={{ flexGrow: 1, minWidth: 0 }}
            >
              <BrandMark />
              <Typography
                variant="h6"
                component="div"
                noWrap
                sx={{
                  fontWeight: 600,
                  fontSize: '0.975rem',
                  color: PALETTE.inkPrimary,
                }}
              >
                {title}
              </Typography>
            </Stack>

            {user && (
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ flexShrink: 0 }}
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.25,
                    py: 0.5,
                    borderRadius: '6px',
                    bgcolor: PALETTE.raised,
                    border: `1px solid ${PALETTE.hairline}`,
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor:
                        user.role === 'admin'
                          ? PALETTE.accent
                          : PALETTE.delivered,
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 500,
                      color: PALETTE.inkPrimary,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {roleLabel}
                  </Typography>
                </Box>

                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: MONO_FONT,
                    color: PALETTE.inkSecondary,
                    display: { xs: 'none', md: 'block' },
                  }}
                >
                  {user.email}
                </Typography>

                <Button
                  variant="outlined"
                  size="small"
                  color="secondary"
                  disabled={signingOut}
                  startIcon={<LogoutIcon sx={{ fontSize: 16 }} />}
                  onClick={handleLogout}
                  sx={{
                    height: 32,
                    px: 1.5,
                    fontSize: '0.8125rem',
                    color: PALETTE.inkPrimary,
                  }}
                >
                  Logout
                </Button>
              </Stack>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Container
        maxWidth="xl"
        component="main"
        sx={{
          flexGrow: 1,
          px: { xs: 2, sm: 3 },
          py: { xs: 3, sm: 4 },
        }}
      >
        {children}
      </Container>
    </Box>
  );
}
