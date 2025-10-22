/**
 * Accessibility Utilities
 * WCAG AA compliant accessibility helpers and utilities
 */

// ARIA Roles and Labels
export const ARIA_ROLES = {
  button: 'button',
  navigation: 'navigation',
  main: 'main',
  complementary: 'complementary',
  banner: 'banner',
  contentinfo: 'contentinfo',
  region: 'region',
  dialog: 'dialog',
  alert: 'alert',
  status: 'status',
  log: 'log',
  marquee: 'marquee',
  timer: 'timer',
  tablist: 'tablist',
  tab: 'tab',
  tabpanel: 'tabpanel',
  menu: 'menu',
  menuitem: 'menuitem',
  menubar: 'menubar',
  toolbar: 'toolbar',
  grid: 'grid',
  row: 'row',
  cell: 'cell',
  columnheader: 'columnheader',
  rowheader: 'rowheader',
} as const;

// ARIA States and Properties
export const ARIA_STATES = {
  expanded: 'aria-expanded',
  selected: 'aria-selected',
  checked: 'aria-checked',
  pressed: 'aria-pressed',
  disabled: 'aria-disabled',
  hidden: 'aria-hidden',
  live: 'aria-live',
  atomic: 'aria-atomic',
  relevant: 'aria-relevant',
  busy: 'aria-busy',
  current: 'aria-current',
  describedby: 'aria-describedby',
  labelledby: 'aria-labelledby',
  controls: 'aria-controls',
  owns: 'aria-owns',
  flowto: 'aria-flowto',
  posinset: 'aria-posinset',
  setsize: 'aria-setsize',
  level: 'aria-level',
  sort: 'aria-sort',
  valuemin: 'aria-valuemin',
  valuemax: 'aria-valuemax',
  valuenow: 'aria-valuenow',
  valuetext: 'aria-valuetext',
} as const;

// Focus Management
export const FOCUS_SELECTORS = {
  focusable: 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
  interactive: 'button, [href], input, select, textarea, [role="button"], [role="link"]',
  skipLinks: 'a[href^="#main"], a[href^="#navigation"]',
} as const;

// Color Contrast Ratios (WCAG AA)
export const CONTRAST_RATIOS = {
  normal: 4.5,
  large: 3.0,
  enhanced: 7.0, // AAA
} as const;

// Screen Reader Only Class
export const SR_ONLY = 'sr-only';

// Focus Visible Class
export const FOCUS_VISIBLE = 'focus-visible';

// Skip Link Component
export const SkipLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a
    href={href}
    className={`${SR_ONLY} focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-500 text-white px-4 py-2 rounded-md z-50`}
  >
    {children}
  </a>
);

// High Contrast Mode Detection
export function isHighContrastMode(): boolean {
  if (typeof window === 'undefined') return false;
  
  const mediaQuery = window.matchMedia('(prefers-contrast: high)');
  return mediaQuery.matches;
}

// Reduced Motion Detection
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
}

// Color Scheme Detection
export function prefersDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  return mediaQuery.matches;
}

// Announce to Screen Reader
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
  if (typeof window === 'undefined') return;
  
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = SR_ONLY;
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    if (document.body.contains(announcement)) {
      document.body.removeChild(announcement);
    }
  }, 1000);
}

// Focus Trap
export function trapFocus(element: HTMLElement): () => void {
  const focusableElements = element.querySelectorAll(FOCUS_SELECTORS.focusable);
  const firstElement = focusableElements[0] as HTMLElement;
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          event.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          event.preventDefault();
        }
      }
    }
  };

  element.addEventListener('keydown', handleKeyDown);
  firstElement?.focus();

  return () => {
    element.removeEventListener('keydown', handleKeyDown);
  };
}

// Keyboard Navigation Helper
export function getNextFocusableElement(
  currentElement: HTMLElement,
  direction: 'next' | 'previous' = 'next'
): HTMLElement | null {
  const focusableElements = Array.from(
    document.querySelectorAll(FOCUS_SELECTORS.focusable)
  ) as HTMLElement[];
  
  const currentIndex = focusableElements.indexOf(currentElement);
  
  if (currentIndex === -1) return null;
  
  const nextIndex = direction === 'next' 
    ? (currentIndex + 1) % focusableElements.length
    : currentIndex === 0 
      ? focusableElements.length - 1 
      : currentIndex - 1;
  
  return focusableElements[nextIndex] || null;
}

// ARIA Label Generator
export function generateAriaLabel(element: HTMLElement): string {
  const text = element.textContent?.trim() || '';
  const role = element.getAttribute('role') || element.tagName.toLowerCase();
  const type = element.getAttribute('type') || '';
  
  if (text) return text;
  
  switch (role) {
    case 'button':
      return 'Button';
    case 'link':
      return 'Link';
    case 'textbox':
      return 'Text input';
    case 'checkbox':
      return 'Checkbox';
    case 'radio':
      return 'Radio button';
    case 'slider':
      return 'Slider';
    case 'progressbar':
      return 'Progress bar';
    default:
      return `${role} ${type}`.trim();
  }
}

// Validation Helpers
export function validateColorContrast(foreground: string, background: string): boolean {
  // This is a simplified validation - in production, use a proper color contrast library
  const fgLuminance = getLuminance(foreground);
  const bgLuminance = getLuminance(background);
  
  const contrast = (Math.max(fgLuminance, bgLuminance) + 0.05) / (Math.min(fgLuminance, bgLuminance) + 0.05);
  
  return contrast >= CONTRAST_RATIOS.normal;
}

function getLuminance(color: string): number {
  // Simplified luminance calculation
  // In production, use a proper color library
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;
  
  const [rs, gs, bs] = [r, g, b].map(c => 
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  );
  
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}
