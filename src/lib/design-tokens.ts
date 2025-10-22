/**
 * BedrockKit Design System Tokens
 * Inspired by neon energy ring aesthetic with dark professional theme
 * 
 * Structure: Elements → Behavior → Constraints → States
 */

// ============================================================================
// ELEMENTS - Visual Foundation
// ============================================================================

export const dimensions = {
  // Exact dimensions as specified
  sidebar: {
    width: '288px',
    collapsed: '64px',
  },
  container: {
    maxWidth: '1280px',
    gutter: '24px',
  },
  // Systematic spacing scale
  spacing: {
    xs: '4px',    // 0.25rem
    sm: '8px',    // 0.5rem
    md: '12px',   // 0.75rem
    lg: '16px',   // 1rem
    xl: '20px',   // 1.25rem
    '2xl': '24px', // 1.5rem
    '3xl': '32px', // 2rem
    '4xl': '40px', // 2.5rem
    '5xl': '48px', // 3rem
    '6xl': '64px', // 4rem
    '7xl': '80px', // 5rem
  },
  // Icon sizes
  icons: {
    xs: '16px',
    sm: '20px',
    md: '24px',
    lg: '28px',
    xl: '32px',
  },
  // Minimum heights
  minHeights: {
    button: '40px',
    input: '44px',
    card: '140px',
    section: '200px',
  },
} as const;

// ============================================================================
// BEHAVIOR - Color System with Hex Codes and Semantic Names
// ============================================================================

export const colors = {
  // Primary brand colors - Electric blue/ember orange
  primary: {
    50: '#fef7ee',   // Lightest orange
    100: '#fdedd3',  // Very light orange
    200: '#fbd7a6',  // Light orange
    300: '#f8b974',  // Medium light orange
    400: '#f59442',  // Medium orange
    500: '#f97316',  // Base orange (#f97316)
    600: '#ea580c',  // Dark orange
    700: '#c2410c',  // Darker orange
    800: '#9a3412',  // Very dark orange
    900: '#7c2d12',  // Darkest orange
    950: '#431407',  // Almost black orange
  },
  
  // Electric blue accent
  accent: {
    50: '#eff6ff',   // Lightest blue
    100: '#dbeafe',  // Very light blue
    200: '#bfdbfe',  // Light blue
    300: '#93c5fd',  // Medium light blue
    400: '#60a5fa',  // Medium blue
    500: '#3b82f6',  // Base blue (#3b82f6)
    600: '#2563eb',  // Dark blue
    700: '#1d4ed8',  // Darker blue
    800: '#1e40af',  // Very dark blue
    900: '#1e3a8a',  // Darkest blue
    950: '#172554',  // Almost black blue
  },

  // Surface colors - Dark professional theme
  surface: {
    background: '#0a0a0a',      // Deep black
    card: '#111111',            // Card background
    elevated: '#1a1a1a',        // Elevated surfaces
    overlay: '#00000080',       // Overlay with opacity
    glass: '#ffffff08',         // Glass effect
  },

  // Text colors
  text: {
    primary: '#ffffff',         // Primary text
    secondary: '#a3a3a3',       // Secondary text
    tertiary: '#737373',        // Tertiary text
    disabled: '#404040',        // Disabled text
    inverse: '#000000',         // Inverse text
  },

  // Border colors
  border: {
    primary: '#262626',         // Primary borders
    secondary: '#404040',       // Secondary borders
    accent: '#f97316',          // Accent borders
    focus: '#3b82f6',           // Focus borders
  },

  // Status colors
  status: {
    success: '#10b981',         // Green
    warning: '#f59e0b',         // Amber
    error: '#ef4444',           // Red
    info: '#3b82f6',            // Blue
  },

  // Neon energy ring colors
  neon: {
    glow: '#f97316',            // Orange glow
    ring: '#3b82f6',            // Blue ring
    pulse: '#fbbf24',           // Yellow pulse
    energy: '#ec4899',          // Pink energy
  },
} as const;

// ============================================================================
// CONSTRAINTS - Typography Scale
// ============================================================================

export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'Consolas', 'monospace'],
  },
  fontSize: {
    xs: ['12px', { lineHeight: '16px', letterSpacing: '0.025em' }],
    sm: ['14px', { lineHeight: '20px', letterSpacing: '0.025em' }],
    base: ['16px', { lineHeight: '24px', letterSpacing: '0' }],
    lg: ['18px', { lineHeight: '28px', letterSpacing: '0' }],
    xl: ['20px', { lineHeight: '28px', letterSpacing: '0' }],
    '2xl': ['24px', { lineHeight: '32px', letterSpacing: '0' }],
    '3xl': ['30px', { lineHeight: '36px', letterSpacing: '-0.025em' }],
    '4xl': ['36px', { lineHeight: '40px', letterSpacing: '-0.025em' }],
    '5xl': ['48px', { lineHeight: '1', letterSpacing: '-0.025em' }],
    '6xl': ['60px', { lineHeight: '1', letterSpacing: '-0.025em' }],
  },
  fontWeight: {
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
} as const;

// ============================================================================
// STATES - Interactive States and Animations
// ============================================================================

export const states = {
  // Hover effects
  hover: {
    lift: 'transform translate-y-[-2px]',
    glow: 'shadow-lg shadow-orange-500/20',
    scale: 'scale-105',
    brightness: 'brightness-110',
  },
  
  // Focus states
  focus: {
    ring: 'ring-2 ring-blue-500 ring-offset-2 ring-offset-black',
    outline: 'outline-none',
  },
  
  // Active states
  active: {
    scale: 'scale-95',
    brightness: 'brightness-95',
  },
  
  // Disabled states
  disabled: {
    opacity: 'opacity-50',
    cursor: 'cursor-not-allowed',
    pointerEvents: 'pointer-events-none',
  },
  
  // Loading states
  loading: {
    pulse: 'animate-pulse',
    spin: 'animate-spin',
    bounce: 'animate-bounce',
  },
} as const;

// ============================================================================
// ANIMATIONS - Motion Design
// ============================================================================

export const animations = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  easing: {
    ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  keyframes: {
    glow: {
      '0%, 100%': { boxShadow: '0 0 5px #f97316' },
      '50%': { boxShadow: '0 0 20px #f97316, 0 0 30px #f97316' },
    },
    pulse: {
      '0%, 100%': { opacity: '1' },
      '50%': { opacity: '0.5' },
    },
    slideIn: {
      '0%': { transform: 'translateX(-100%)' },
      '100%': { transform: 'translateX(0)' },
    },
  },
} as const;

// ============================================================================
// RESPONSIVE BREAKPOINTS
// ============================================================================

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// ============================================================================
// ACCESSIBILITY CONSTRAINTS
// ============================================================================

export const accessibility = {
  // WCAG AA compliance
  contrast: {
    normal: '4.5:1',
    large: '3:1',
  },
  // Focus indicators
  focus: {
    visible: true,
    style: 'ring-2 ring-blue-500',
  },
  // ARIA roles
  roles: {
    button: 'button',
    navigation: 'navigation',
    main: 'main',
    complementary: 'complementary',
    banner: 'banner',
    contentinfo: 'contentinfo',
  },
  // Keyboard navigation
  keyboard: {
    tabIndex: {
      focusable: '0',
      notFocusable: '-1',
    },
  },
} as const;

// ============================================================================
// PERFORMANCE HINTS
// ============================================================================

export const performance = {
  // Lazy loading
  lazy: {
    threshold: '0.1',
    rootMargin: '50px',
  },
  // Reduced motion
  motion: {
    respect: 'prefers-reduced-motion',
    fallback: 'none',
  },
  // Critical resources
  critical: {
    fonts: ['Inter'],
    styles: ['base', 'components'],
  },
} as const;

// ============================================================================
// COMPONENT TOKENS
// ============================================================================

export const components = {
  button: {
    height: dimensions.minHeights.button,
    padding: `${dimensions.spacing.md} ${dimensions.spacing.lg}`,
    borderRadius: '8px',
    fontSize: typography.fontSize.sm[0],
    fontWeight: typography.fontWeight.medium,
  },
  card: {
    minHeight: dimensions.minHeights.card,
    padding: dimensions.spacing['2xl'],
    borderRadius: '12px',
    border: `1px solid ${colors.border.primary}`,
    background: colors.surface.card,
  },
  input: {
    height: dimensions.minHeights.input,
    padding: `${dimensions.spacing.md} ${dimensions.spacing.lg}`,
    borderRadius: '8px',
    fontSize: typography.fontSize.base[0],
  },
} as const;

// ============================================================================
// EXPORT ALL TOKENS
// ============================================================================

export const designTokens = {
  dimensions,
  colors,
  typography,
  states,
  animations,
  breakpoints,
  accessibility,
  performance,
  components,
} as const;

export type DesignTokens = typeof designTokens;
export type ColorScale = keyof typeof colors.primary;
export type SpacingScale = keyof typeof dimensions.spacing;
export type TypographyScale = keyof typeof typography.fontSize;
