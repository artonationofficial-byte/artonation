declare global {
  interface Window {
    Tawk_API?: {
      onLoad?: () => void;
      hideWidget?: () => void;
      showWidget?: () => void;
      toggleWidget?: () => void;
      visitor?: {
        name?: string | null;
        email?: string | null;
      };
      setAttributes?: (attrs: Record<string, unknown>, callback?: () => void) => void;
    };
    Tawk_LoadStart?: Date;
  }
}

let isLoaded = false;

type InitOptions = {
  user?: {
    uid: string;
    email: string | null;
    displayName: string | null;
    tawkHash?: string;
  } | null;
};

/**
 * Set visitor info in Tawk widget
 * This allows Tawk to track user by email and restore chat history
 * No authentication needed - free Tawk tier
 */
function applyVisitor(user: NonNullable<InitOptions['user']>): void {
  if (typeof window === 'undefined' || !window.Tawk_API) return;

  const name = user.displayName || user.email || user.uid;
  const email = user.email || undefined;

  console.log('[Tawk] Setting visitor info:', { name, email });

  // Method 1: Using visitor object (works after widget loads)
  try {
    if (window.Tawk_API.visitor) {
      window.Tawk_API.visitor.name = name;
      if (email) window.Tawk_API.visitor.email = email;
      console.log('[Tawk] Set via visitor object');
    }
  } catch (err) {
    console.warn('[Tawk] Error setting via visitor object:', err);
  }

  // Method 2: Using setAttributes (Tawk's recommended way)
  const applyAttrs = () => {
    try {
      if (window.Tawk_API?.setAttributes) {
        window.Tawk_API.setAttributes({
          name,
          email,
        });
        console.log('[Tawk] Set via setAttributes');
      }
    } catch (err) {
      console.warn('[Tawk] Error in setAttributes:', err);
    }
  };

  // If setAttributes is ready, call immediately
  if (window.Tawk_API.setAttributes) {
    applyAttrs();
  } else {
    // Wait for widget to load, then set attributes
    const checkLoaded = () => {
      if (window.Tawk_API && window.Tawk_API.setAttributes) {
        applyAttrs();
      } else {
        setTimeout(checkLoaded, 100);
      }
    };

    // Start checking after widget loads
    const prevOnLoad = window.Tawk_API.onLoad;
    window.Tawk_API.onLoad = () => {
      try {
        prevOnLoad?.();
      } finally {
        applyAttrs();
      }
    };
  }
}

export function initTawk(options: InitOptions = {}): void {
  if (typeof window === 'undefined') return;

  const propertyId = (import.meta.env as any).VITE_TAWK_PROPERTY_ID;
  const widgetId = (import.meta.env as any).VITE_TAWK_WIDGET_ID;

  console.log('[Tawk] initTawk called with options:', options);

  if (!propertyId || !widgetId) {
    console.error('[Tawk] Missing VITE_TAWK_PROPERTY_ID or VITE_TAWK_WIDGET_ID');
    console.log('[Tawk] propertyId:', propertyId);
    console.log('[Tawk] widgetId:', widgetId);
    return;
  }

  // If already injected, only update visitor metadata (if provided).
  if (isLoaded) {
    console.log('[Tawk] Already loaded, updating visitor info');
    if (options.user) applyVisitor(options.user);
    return;
  }

  console.log('[Tawk] Loading Tawk widget for the first time');
  window.Tawk_LoadStart = new Date();

  const s1 = document.createElement('script');
  const s0 = document.getElementsByTagName('script')[0];
  s1.async = true;
  s1.src = `https://embed.tawk.to/${propertyId}/${widgetId}`;
  s1.charset = 'UTF-8';
  s1.setAttribute('crossorigin', '*');
  s0?.parentNode?.insertBefore(s1, s0);

  console.log('[Tawk] Script injected:', s1.src);

  window.Tawk_API = window.Tawk_API || {};

  if (options.user) applyVisitor(options.user);

  isLoaded = true;
}

export function shutdownTawk(): void {
  if (typeof window === 'undefined') return;

  const tawkElements = document.querySelectorAll(
    'iframe[src*="tawk.to"], script[src*="tawk.to"]',
  );

  tawkElements.forEach((el) => {
    el.parentNode?.removeChild(el);
  });

  delete window.Tawk_API;
  delete window.Tawk_LoadStart;
  isLoaded = false;
}

/**
 * Shows the Tawk chat widget as a small popup window (not full page)
 */
export function showTawkWidget(): void {
  if (typeof window === 'undefined' || !window.Tawk_API) return;

  try {
    if (window.Tawk_API.showWidget) {
      window.Tawk_API.showWidget();
      console.log('[Tawk] Widget shown');
    } else if (window.Tawk_API.toggleWidget) {
      window.Tawk_API.toggleWidget();
      console.log('[Tawk] Widget toggled');
    }
  } catch (err) {
    console.error('[Tawk] Error showing widget:', err);
  }
}

/**
 * Hides the Tawk chat widget
 */
export function hideTawkWidget(): void {
  if (typeof window === 'undefined' || !window.Tawk_API) return;

  try {
    if (window.Tawk_API.hideWidget) {
      window.Tawk_API.hideWidget();
      console.log('[Tawk] Widget hidden');
    }
  } catch (err) {
    console.error('[Tawk] Error hiding widget:', err);
  }
}

/**
 * Toggles the Tawk chat widget (show/hide)
 */
export function toggleTawkWidget(): void {
  if (typeof window === 'undefined' || !window.Tawk_API) return;

  try {
    if (window.Tawk_API.toggleWidget) {
      window.Tawk_API.toggleWidget();
      console.log('[Tawk] Widget toggled');
    }
  } catch (err) {
    console.error('[Tawk] Error toggling widget:', err);
  }
}

/**
 * Closes and cleans up Tawk session when user logs out
 * Prevents chat history from appearing for next user
 */
export function closeTawk(): void {
  if (typeof window === 'undefined') return;

  try {
    // Clear visitor data
    if (window.Tawk_API) {
      window.Tawk_API.visitor = undefined;
    }

    // Shut down Tawk instance
    shutdownTawk();

    console.log('[Tawk] Session closed for logged out user');
  } catch (error) {
    console.warn('[Tawk] Error closing Tawk session:', error);
  }
}

