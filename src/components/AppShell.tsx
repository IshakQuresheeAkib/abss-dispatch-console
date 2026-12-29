import { useState, type ReactNode } from 'react';
import LogoutIcon from '@mui/icons-material/Logout';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MONO_FONT } from '../theme';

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
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <rect width="32" height="32" rx="7" fill="#C2410C" />
        <path
          d="M8.5 21.5C15.5 21.5 16.5 10.5 23.5 10.5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="8.5" cy="21.5" r="3.4" fill="#FFFFFF" />
        <circle cx="23.5" cy="10.5" r="3.4" fill="#FFFFFF" />
        <circle cx="23.5" cy="10.5" r="1.45" fill="#C2410C" />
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
          bgcolor: 'background.paper',
          color: 'text.primary',
          border: 'none',
          borderBottom: 1,
          borderColor: 'divider',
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
                  fontWeight: 500,
                  fontSize: '1rem',
                  color: 'text.primary',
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
                <Chip
                  size="small"
                  variant="outlined"
                  icon={
                    <Box
                      component="span"
                      aria-hidden="true"
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor:
                          user.role === 'admin' ? 'primary.main' : 'success.main',
                        ml: 1,
                      }}
                    />
                  }
                  label={roleLabel}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    height: 26,
                    bgcolor: 'surface.raised',
                    borderColor: 'divider',
                    color: 'text.primary',
                    fontSize: '0.75rem',
                  }}
                />

                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: MONO_FONT,
                    color: 'text.secondary',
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
                    color: 'text.primary',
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
