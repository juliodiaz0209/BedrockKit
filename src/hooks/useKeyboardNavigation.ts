/**
 * Keyboard Navigation Hook
 * Implements comprehensive keyboard navigation for dashboard components
 * Supports arrow keys, Enter, Escape, and Tab navigation
 */

import { useEffect, useCallback, useRef } from 'react';

export interface KeyboardNavigationOptions {
  onEnter?: () => void;
  onEscape?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  onTab?: () => void;
  onShiftTab?: () => void;
  preventDefault?: boolean;
  stopPropagation?: boolean;
}

export function useKeyboardNavigation(options: KeyboardNavigationOptions = {}) {
  const {
    onEnter,
    onEscape,
    onArrowUp,
    onArrowDown,
    onArrowLeft,
    onArrowRight,
    onTab,
    onShiftTab,
    preventDefault = true,
    stopPropagation = false,
  } = options;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (stopPropagation) {
        event.stopPropagation();
      }

      switch (event.key) {
        case 'Enter':
        case ' ':
          if (onEnter) {
            onEnter();
            if (preventDefault) event.preventDefault();
          }
          break;
        case 'Escape':
          if (onEscape) {
            onEscape();
            if (preventDefault) event.preventDefault();
          }
          break;
        case 'ArrowUp':
          if (onArrowUp) {
            onArrowUp();
            if (preventDefault) event.preventDefault();
          }
          break;
        case 'ArrowDown':
          if (onArrowDown) {
            onArrowDown();
            if (preventDefault) event.preventDefault();
          }
          break;
        case 'ArrowLeft':
          if (onArrowLeft) {
            onArrowLeft();
            if (preventDefault) event.preventDefault();
          }
          break;
        case 'ArrowRight':
          if (onArrowRight) {
            onArrowRight();
            if (preventDefault) event.preventDefault();
          }
          break;
        case 'Tab':
          if (event.shiftKey && onShiftTab) {
            onShiftTab();
            if (preventDefault) event.preventDefault();
          } else if (!event.shiftKey && onTab) {
            onTab();
            if (preventDefault) event.preventDefault();
          }
          break;
      }
    },
    [
      onEnter,
      onEscape,
      onArrowUp,
      onArrowDown,
      onArrowLeft,
      onArrowRight,
      onTab,
      onShiftTab,
      preventDefault,
      stopPropagation,
    ]
  );

  return { handleKeyDown };
}

/**
 * Focus Management Hook
 * Manages focus states and provides accessibility utilities
 */
export function useFocusManagement() {
  const focusRef = useRef<HTMLElement>(null);

  const focus = useCallback(() => {
    if (focusRef.current) {
      focusRef.current.focus();
    }
  }, []);

  const blur = useCallback(() => {
    if (focusRef.current) {
      focusRef.current.blur();
    }
  }, []);

  const setFocusRef = useCallback((element: HTMLElement | null) => {
    focusRef.current = element;
  }, []);

  return {
    focusRef,
    focus,
    blur,
    setFocusRef,
  };
}

/**
 * ARIA Live Region Hook
 * Provides announcements for screen readers
 */
export function useAriaLive() {
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }, []);

  return { announce };
}

/**
 * Reduced Motion Hook
 * Detects user's motion preferences
 */
export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
}

// Import useState for the reduced motion hook
import { useState } from 'react';
