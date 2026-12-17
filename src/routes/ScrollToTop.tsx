import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Every screen change starts at the top, as the old state machine did. */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}
