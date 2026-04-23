import { useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { LoginModalContext, QuoteModalContext } from '../App';

/**
 * ScrollToTop component - automatically scrolls to top when route changes
 * Also closes any open modals when navigating to a different page
 */
export const ScrollToTop = () => {
  const { pathname } = useLocation();
  const loginModalContext = useContext(LoginModalContext);
  const quoteModalContext = useContext(QuoteModalContext);

  useEffect(() => {
    // Close modals when route changes (only if contexts exist)
    if (loginModalContext?.closeLoginModal) {
      loginModalContext.closeLoginModal();
    }
    if (quoteModalContext?.closeQuoteModal) {
      quoteModalContext.closeQuoteModal();
    }

    // Scroll to top smoothly
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  }, [pathname]);

  return null;
};

export default ScrollToTop;
