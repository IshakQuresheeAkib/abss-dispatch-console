import { createTheme } from '@mui/material/styles';

export const MONO_FONT = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
export const EASING_CURVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const PALETTE = {
  canvas: '#F6F5F1',
  surface: '#FFFFFF',
  raised: '#F1EFEA',
  inkPrimary: '#181715',
  inkSecondary: '#57534E',
  inkMuted: '#78716C',
  hairline: 'rgba(24, 23, 21, 0.10)',
  hairlineStrong: 'rgba(24, 23, 21, 0.18)',
  accent: '#C2410C',
  accentHover: '#9A3412',
  accentSoft: 'rgba(194, 65, 12, 0.08)',
  delivered: '#15803D',
  deliveredSoft: 'rgba(21, 128, 61, 0.08)',
  transit: '#1D4ED8',
  transitSoft: 'rgba(29, 78, 216, 0.08)',
  failed: '#B91C1C',
  failedSoft: 'rgba(185, 28, 28, 0.08)',
  fragile: '#B45309',
  fragileSoft: 'rgba(180, 83, 9, 0.09)',
} as const;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: PALETTE.accent,
      dark: PALETTE.accentHover,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: PALETTE.inkPrimary,
      dark: '#0C0B0A',
      contrastText: '#FFFFFF',
    },
    success: {
      main: PALETTE.delivered,
    },
    error: {
      main: PALETTE.failed,
    },
    warning: {
      main: PALETTE.fragile,
    },
    info: {
      main: PALETTE.transit,
    },
    background: {
      default: PALETTE.canvas,
      paper: PALETTE.surface,
    },
    text: {
      primary: PALETTE.inkPrimary,
      secondary: PALETTE.inkSecondary,
      disabled: PALETTE.inkMuted,
    },
    divider: PALETTE.hairline,
  },
  typography: {
    fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h4: {
      fontWeight: 500,
      fontSize: '1.875rem',
      lineHeight: 1.15,
      letterSpacing: '-0.02em',
    },
    h5: {
      fontWeight: 500,
      fontSize: '1.375rem',
      lineHeight: 1.25,
      letterSpacing: '-0.015em',
    },
    h6: {
      fontWeight: 500,
      fontSize: '1rem',
      lineHeight: 1.35,
      letterSpacing: 0,
    },
    subtitle1: {
      fontWeight: 500,
      fontSize: '0.9375rem',
      lineHeight: 1.4,
    },
    subtitle2: {
      fontWeight: 500,
      fontSize: '0.875rem',
      lineHeight: 1.4,
    },
    body1: {
      fontWeight: 400,
      fontSize: '0.9375rem',
      lineHeight: 1.5,
    },
    body2: {
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.45,
    },
    caption: {
      fontWeight: 400,
      fontSize: '0.75rem',
      lineHeight: 1.4,
      letterSpacing: '0.01em',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      letterSpacing: 0,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: PALETTE.canvas,
          color: PALETTE.inkPrimary,
          WebkitFontSmoothing: 'antialiased',
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${PALETTE.hairline}`,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${PALETTE.hairline}`,
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: `background-color 150ms ${EASING_CURVE}, border-color 150ms ${EASING_CURVE}, color 150ms ${EASING_CURVE}, transform 120ms ${EASING_CURVE}`,
          '&:active': {
            transform: 'scale(0.985)',
          },
        },
        outlined: {
          borderColor: PALETTE.hairlineStrong,
          '&:hover': {
            borderColor: PALETTE.inkPrimary,
            backgroundColor: PALETTE.raised,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: PALETTE.surface,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.hairlineStrong,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: PALETTE.inkSecondary,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: PALETTE.hairline,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: PALETTE.surface,
          borderRadius: 14,
          boxShadow: '0 16px 40px rgba(24, 23, 21, 0.16)',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(24, 23, 21, 0.45)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: PALETTE.inkPrimary,
          color: '#FFFFFF',
          fontSize: '0.75rem',
          borderRadius: 6,
          padding: '6px 10px',
        },
        arrow: {
          color: PALETTE.inkPrimary,
        },
      },
    },
  },
});
