import { createTheme } from '@mui/material/styles';

export const MONO_FONT = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
export const EASING_CURVE = 'cubic-bezier(0.22, 1, 0.36, 1)';

declare module '@mui/material/styles' {
  interface Palette {
    surface: {
      raised: string;
      hover: string;
      deliveredTint: string;
    };
    border: {
      subtle: string;
      strong: string;
    };
  }
  interface PaletteOptions {
    surface?: {
      raised: string;
      hover: string;
      deliveredTint: string;
    };
    border?: {
      subtle: string;
      strong: string;
    };
  }
}

const COLORS = {
  canvas: '#F6F5F1',
  paper: '#FFFFFF',
  raised: '#F1EFEA',
  hover: '#FAF9F6',
  deliveredTint: '#FAFBF9',
  inkPrimary: '#181715',
  inkSecondary: '#57534E',
  inkMuted: '#78716C',
  hairline: 'rgba(24, 23, 21, 0.10)',
  hairlineStrong: 'rgba(24, 23, 21, 0.18)',
  accent: '#C2410C',
  accentHover: '#9A3412',
  delivered: '#15803D',
  transit: '#1D4ED8',
  failed: '#B91C1C',
  fragile: '#B45309',
} as const;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: COLORS.accent,
      dark: COLORS.accentHover,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: COLORS.inkPrimary,
      dark: '#0C0B0A',
      contrastText: '#FFFFFF',
    },
    success: {
      main: COLORS.delivered,
    },
    error: {
      main: COLORS.failed,
    },
    warning: {
      main: COLORS.fragile,
    },
    info: {
      main: COLORS.transit,
    },
    background: {
      default: COLORS.canvas,
      paper: COLORS.paper,
    },
    text: {
      primary: COLORS.inkPrimary,
      secondary: COLORS.inkSecondary,
      disabled: COLORS.inkMuted,
    },
    divider: COLORS.hairline,
    surface: {
      raised: COLORS.raised,
      hover: COLORS.hover,
      deliveredTint: COLORS.deliveredTint,
    },
    border: {
      subtle: COLORS.hairline,
      strong: COLORS.hairlineStrong,
    },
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
          backgroundColor: COLORS.canvas,
          color: COLORS.inkPrimary,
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
          border: `1px solid ${COLORS.hairline}`,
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
          border: `1px solid ${COLORS.hairline}`,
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
          borderColor: COLORS.hairlineStrong,
          '&:hover': {
            borderColor: COLORS.inkPrimary,
            backgroundColor: COLORS.raised,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: COLORS.paper,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.hairlineStrong,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: COLORS.inkSecondary,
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
          borderBottomColor: COLORS.hairline,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: COLORS.paper,
          borderRadius: 14,
          boxShadow: '0 16px 40px rgba(24, 23, 21, 0.16)',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(24, 23, 21, 0.12)',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          '&:not(.MuiBackdrop-invisible)': {
            backgroundColor: 'rgba(24, 23, 21, 0.45)',
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.inkPrimary,
          color: '#FFFFFF',
          fontSize: '0.75rem',
          borderRadius: 6,
          padding: '6px 10px',
        },
        arrow: {
          color: COLORS.inkPrimary,
        },
      },
    },
  },
});
