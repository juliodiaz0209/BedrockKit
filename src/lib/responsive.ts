/**
 * Responsive Utilities
 * Breakpoint management and responsive design helpers
 */

import { useState, useEffect } from 'react';

// Breakpoints matching design system
export const BREAKPOINTS = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

// Media Query Hooks
export function useBreakpoint(breakpoint: Breakpoint): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia(`(min-width: ${BREAKPOINTS[breakpoint]})`);
    setMatches(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [breakpoint]);

  return matches;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [query]);

  return matches;
}

// Responsive Values Hook
export function useResponsiveValue<T>(values: Partial<Record<Breakpoint, T>>, defaultValue: T): T {
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateValue = () => {
      const width = window.innerWidth;
      
      if (width >= 1536) {
        setValue(values['2xl'] ?? values.xl ?? values.lg ?? values.md ?? values.sm ?? defaultValue);
      } else if (width >= 1280) {
        setValue(values.xl ?? values.lg ?? values.md ?? values.sm ?? defaultValue);
      } else if (width >= 1024) {
        setValue(values.lg ?? values.md ?? values.sm ?? defaultValue);
      } else if (width >= 768) {
        setValue(values.md ?? values.sm ?? defaultValue);
      } else if (width >= 640) {
        setValue(values.sm ?? defaultValue);
      } else {
        setValue(defaultValue);
      }
    };

    updateValue();
    window.addEventListener('resize', updateValue);
    return () => window.removeEventListener('resize', updateValue);
  }, [values, defaultValue]);

  return value;
}

// Container Queries (when supported)
export function useContainerQuery(containerRef: React.RefObject<HTMLElement>, query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (!containerRef.current || typeof window === 'undefined') return;

    // Fallback to window resize for now
    // In the future, use ResizeObserver for true container queries
    const updateMatches = () => {
      if (!containerRef.current) return;
      
      const width = containerRef.current.offsetWidth;
      
      // Parse query and check conditions
      if (query.includes('min-width:')) {
        const minWidth = parseInt(query.match(/min-width:\s*(\d+)px/)?.[1] || '0');
        setMatches(width >= minWidth);
      } else if (query.includes('max-width:')) {
        const maxWidth = parseInt(query.match(/max-width:\s*(\d+)px/)?.[1] || '0');
        setMatches(width <= maxWidth);
      }
    };

    updateMatches();
    window.addEventListener('resize', updateMatches);
    return () => window.removeEventListener('resize', updateMatches);
  }, [containerRef, query]);

  return matches;
}

// Responsive Grid Columns
export function getResponsiveGridColumns(breakpoint: Breakpoint): number {
  switch (breakpoint) {
    case 'sm':
      return 1;
    case 'md':
      return 2;
    case 'lg':
      return 3;
    case 'xl':
      return 4;
    case '2xl':
      return 5;
    default:
      return 1;
  }
}

// Responsive Spacing
export function getResponsiveSpacing(breakpoint: Breakpoint): string {
  switch (breakpoint) {
    case 'sm':
      return '16px';
    case 'md':
      return '20px';
    case 'lg':
      return '24px';
    case 'xl':
      return '28px';
    case '2xl':
      return '32px';
    default:
      return '16px';
  }
}

// Responsive Typography Scale
export function getResponsiveFontSize(breakpoint: Breakpoint, baseSize: 'sm' | 'base' | 'lg' | 'xl'): string {
  const scale = {
    sm: { sm: '12px', base: '14px', lg: '16px', xl: '18px' },
    md: { sm: '13px', base: '15px', lg: '17px', xl: '19px' },
    lg: { sm: '14px', base: '16px', lg: '18px', xl: '20px' },
    xl: { sm: '15px', base: '17px', lg: '19px', xl: '21px' },
    '2xl': { sm: '16px', base: '18px', lg: '20px', xl: '22px' },
  };
  
  return scale[breakpoint][baseSize];
}

// Mobile-First Media Queries
export const MEDIA_QUERIES = {
  sm: `@media (min-width: ${BREAKPOINTS.sm})`,
  md: `@media (min-width: ${BREAKPOINTS.md})`,
  lg: `@media (min-width: ${BREAKPOINTS.lg})`,
  xl: `@media (min-width: ${BREAKPOINTS.xl})`,
  '2xl': `@media (min-width: ${BREAKPOINTS['2xl']})`,
  
  // Max-width queries
  'max-sm': `@media (max-width: ${parseInt(BREAKPOINTS.sm) - 1}px)`,
  'max-md': `@media (max-width: ${parseInt(BREAKPOINTS.md) - 1}px)`,
  'max-lg': `@media (max-width: ${parseInt(BREAKPOINTS.lg) - 1}px)`,
  'max-xl': `@media (max-width: ${parseInt(BREAKPOINTS.xl) - 1}px)`,
  'max-2xl': `@media (max-width: ${parseInt(BREAKPOINTS['2xl']) - 1}px)`,
  
  // Range queries
  'sm-md': `@media (min-width: ${BREAKPOINTS.sm}) and (max-width: ${parseInt(BREAKPOINTS.md) - 1}px)`,
  'md-lg': `@media (min-width: ${BREAKPOINTS.md}) and (max-width: ${parseInt(BREAKPOINTS.lg) - 1}px)`,
  'lg-xl': `@media (min-width: ${BREAKPOINTS.lg}) and (max-width: ${parseInt(BREAKPOINTS.xl) - 1}px)`,
  'xl-2xl': `@media (min-width: ${BREAKPOINTS.xl}) and (max-width: ${parseInt(BREAKPOINTS['2xl']) - 1}px)`,
} as const;

// Device Detection
export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < parseInt(BREAKPOINTS.md);
}

export function isTablet(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= parseInt(BREAKPOINTS.md) && window.innerWidth < parseInt(BREAKPOINTS.lg);
}

export function isDesktop(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= parseInt(BREAKPOINTS.lg);
}

// Touch Detection
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// Orientation Detection
export function useOrientation(): 'portrait' | 'landscape' {
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateOrientation = () => {
      setOrientation(window.innerHeight > window.innerWidth ? 'portrait' : 'landscape');
    };

    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    return () => window.removeEventListener('resize', updateOrientation);
  }, []);

  return orientation;
}

// Responsive Image Sizes
export function getResponsiveImageSizes(breakpoint: Breakpoint): string {
  switch (breakpoint) {
    case 'sm':
      return '100vw';
    case 'md':
      return '50vw';
    case 'lg':
      return '33vw';
    case 'xl':
      return '25vw';
    case '2xl':
      return '20vw';
    default:
      return '100vw';
  }
}

// Responsive Container Width
export function getContainerWidth(breakpoint: Breakpoint): string {
  switch (breakpoint) {
    case 'sm':
      return '100%';
    case 'md':
      return '768px';
    case 'lg':
      return '1024px';
    case 'xl':
      return '1280px';
    case '2xl':
      return '1536px';
    default:
      return '100%';
  }
}
