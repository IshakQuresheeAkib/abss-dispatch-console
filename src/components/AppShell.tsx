import type { ReactNode } from 'react';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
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

export interface AppShellProps {
  title: string;
  children: ReactNode;
}

export function AppShell({ title, children }: AppShellProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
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
          bgcolor: '#0F3D6E',
          border: 'none',
          borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        <Toolbar sx={{ gap: 2, minHeight: { xs: 60, sm: 64 } }}>
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ flexGrow: 1, minWidth: 0 }}
          >
            <LocalShippingIcon sx={{ color: '#FFFFFF', fontSize: 24 }} />
            <Typography
              variant="h6"
              component="div"
              noWrap
              sx={{ color: '#FFFFFF', letterSpacing: '-0.01em' }}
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
                label={roleLabel}
                size="small"
                sx={{
                  bgcolor:
                    user.role === 'admin'
                      ? 'rgba(255, 255, 255, 0.16)'
                      : 'rgba(15, 118, 110, 0.85)',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255, 255, 255, 0.88)',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                {user.email}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                startIcon={<LogoutIcon fontSize="small" />}
                onClick={handleLogout}
                sx={{
                  color: '#FFFFFF',
                  borderColor: 'rgba(255, 255, 255, 0.36)',
                  '&:hover': {
                    borderColor: '#FFFFFF',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Logout
              </Button>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      <Container
        maxWidth="xl"
        component="main"
        sx={{ flexGrow: 1, py: { xs: 2.5, sm: 3.5 } }}
      >
        {children}
      </Container>
    </Box>
  );
}
