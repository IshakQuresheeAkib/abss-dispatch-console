import { createTheme } from '@mui/material/styles';

export const MONO_FONT = "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

export const MOTION = {
  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
  easeInOut: 'cubic-bezier(0.77, 0, 0.175, 1)',
  easeDrawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
  duration: {
    press: 160,
    fast: 140,
    ui: 200,
    modalEnter: 220,
    modalExit: 160,
    collapseEnter: 220,
    collapseExit: 160,
  },
} as const;

export const EASING_CURVE = MOTION.easeOut;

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
        ':root': {
          '--ease-out': MOTION.easeOut,
          '--ease-in-out': MOTION.easeInOut,
          '--ease-drawer': MOTION.easeDrawer,
        },
        body: {
          backgroundColor: COLORS.canvas,
          color: COLORS.inkPrimary,
          WebkitFontSmoothing: 'antialiased',
        },
        '@keyframes df-enter-subtle': {
          from: {
            opacity: 0,
            transform: 'translateY(6px)',
          },
          to: {
            opacity: 1,
            transform: 'translateY(0)',
          },
        },
        '@keyframes df-fade-only': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            scrollBehavior: 'auto !important',
          },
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
          transition: `background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform ${MOTION.duration.press}ms ${MOTION.easeOut}`,
          '&:active:not(:disabled)': {
            transform: 'scale(0.97)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '&:active:not(:disabled)': {
              transform: 'none',
            },
          },
        },
        outlined: {
          borderColor: COLORS.hairlineStrong,
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover': {
              borderColor: COLORS.inkPrimary,
              backgroundColor: COLORS.raised,
            },
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: `background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform ${MOTION.duration.press}ms ${MOTION.easeOut}`,
          '&:active:not(:disabled)': {
            transform: 'scale(0.95)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '&:active:not(:disabled)': {
              transform: 'none',
            },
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
            transition: 'border-color 150ms ease',
          },
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: COLORS.inkSecondary,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
          transition: `background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform ${MOTION.duration.press}ms ${MOTION.easeOut}`,
          '&.MuiChip-clickable:active:not(.Mui-disabled)': {
            transform: 'scale(0.97)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '&.MuiChip-clickable:active:not(.Mui-disabled)': {
              transform: 'none',
            },
          },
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
    MuiCollapse: {
      defaultProps: {
        timeout: {
          enter: MOTION.duration.collapseEnter,
          exit: MOTION.duration.collapseExit,
        },
        easing: {
          enter: MOTION.easeOut,
          exit: MOTION.easeOut,
        },
      },
    },
    MuiDialog: {
      defaultProps: {
        transitionDuration: {
          enter: MOTION.duration.modalEnter,
          exit: MOTION.duration.modalExit,
        },
      },
      styleOverrides: {
        paper: {
          backgroundColor: COLORS.paper,
          borderRadius: 14,
          boxShadow: '0 16px 40px rgba(24, 23, 21, 0.16)',
          transformOrigin: 'center',
          transition: `transform ${MOTION.duration.modalEnter}ms ${MOTION.easeOut}, opacity ${MOTION.duration.modalEnter}ms ${MOTION.easeOut}`,
          '@starting-style': {
            opacity: 0,
            transform: 'scale(0.96)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'opacity 160ms ease',
            '@starting-style': {
              opacity: 0,
              transform: 'none',
            },
          },
        },
      },
    },
    MuiMenu: {
      defaultProps: {
        transitionDuration: {
          enter: 180,
          exit: 120,
        },
      },
      styleOverrides: {
        paper: {
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(24, 23, 21, 0.12)',
          transitionTimingFunction: `${MOTION.easeOut} !important`,
          '@starting-style': {
            opacity: 0,
            transform: 'scale(0.95)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '@starting-style': {
              opacity: 0,
              transform: 'none',
            },
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          transition: 'background-color 120ms ease',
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
      defaultProps: {
        enterDelay: 350,
        enterNextDelay: 0,
        slotProps: {
          transition: {
            timeout: {
              enter: MOTION.duration.fast,
              exit: 100,
            },
          },
        },
      },
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.inkPrimary,
          color: '#FFFFFF',
          fontSize: '0.75rem',
          borderRadius: 6,
          padding: '6px 10px',
          transitionTimingFunction: `${MOTION.easeOut} !important`,
          '@starting-style': {
            opacity: 0,
            transform: 'scale(0.97)',
          },
          '@media (prefers-reduced-motion: reduce)': {
            '@starting-style': {
              opacity: 0,
              transform: 'none',
            },
          },
        },
        arrow: {
          color: COLORS.inkPrimary,
        },
      },
    },
  },
});
