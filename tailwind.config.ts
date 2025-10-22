import type { Config } from 'tailwindcss'
import { designTokens } from './src/lib/design-tokens'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Design System Colors
      colors: {
        // Primary brand colors
        primary: designTokens.colors.primary,
        accent: designTokens.colors.accent,
        
        // Surface colors
        surface: designTokens.colors.surface,
        text: designTokens.colors.text,
        border: designTokens.colors.border,
        status: designTokens.colors.status,
        neon: designTokens.colors.neon,
        
        // Legacy shadcn colors for compatibility
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        ring: 'hsl(var(--ring))',
        input: 'hsl(var(--input))',
      },
      
      // Typography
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
      
      // Spacing
      spacing: designTokens.dimensions.spacing,
      
      // Dimensions
      width: {
        sidebar: designTokens.dimensions.sidebar.width,
        'sidebar-collapsed': designTokens.dimensions.sidebar.collapsed,
      },
      maxWidth: {
        container: designTokens.dimensions.container.maxWidth,
      },
      minHeight: designTokens.dimensions.minHeights,
      
      // Border radius
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      
      // Animations
      animation: {
        glow: 'glow 2s ease-in-out infinite alternate',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: designTokens.animations.keyframes,
      
      // Box shadow
      boxShadow: {
        'neon-orange': '0 0 5px #f97316, 0 0 10px #f97316, 0 0 15px #f97316',
        'neon-blue': '0 0 5px #3b82f6, 0 0 10px #3b82f6, 0 0 15px #3b82f6',
        'glow-orange': '0 0 20px #f97316',
        'glow-blue': '0 0 20px #3b82f6',
      },
      
      // Backdrop blur
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    // Custom plugin for design system utilities
    function({ addUtilities, addComponents, theme }: any) {
      addUtilities({
        // Hover effects
        '.hover-lift': {
          '&:hover': {
            transform: 'translateY(-2px)',
            transition: 'transform 0.2s ease-in-out',
          },
        },
        '.hover-glow': {
          '&:hover': {
            boxShadow: '0 0 20px rgba(249, 115, 22, 0.3)',
            transition: 'box-shadow 0.2s ease-in-out',
          },
        },
        '.hover-scale': {
          '&:hover': {
            transform: 'scale(1.05)',
            transition: 'transform 0.2s ease-in-out',
          },
        },
        
        // Focus states
        '.focus-ring': {
          '&:focus': {
            outline: 'none',
            boxShadow: '0 0 0 2px #3b82f6, 0 0 0 4px rgba(59, 130, 246, 0.1)',
          },
        },
        
        // Glass effect
        '.glass': {
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        
        // Neon effects
        '.neon-glow': {
          boxShadow: '0 0 5px currentColor, 0 0 10px currentColor, 0 0 15px currentColor',
        },
      })
      
      addComponents({
        // Button variants
        '.btn-primary': {
          background: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
          color: '#ffffff',
          padding: `${theme('spacing.3')} ${theme('spacing.6')}`,
          borderRadius: theme('borderRadius.md'),
          fontWeight: theme('fontWeight.medium'),
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 10px 25px rgba(249, 115, 22, 0.3)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        
        // Card variants
        '.card-elevated': {
          background: theme('colors.surface.card'),
          border: `1px solid ${theme('colors.border.primary')}`,
          borderRadius: theme('borderRadius.lg'),
          padding: theme('spacing.6'),
          minHeight: theme('minHeight.card'),
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            borderColor: theme('colors.border.accent'),
          },
        },
      })
    },
  ],
}
export default config
