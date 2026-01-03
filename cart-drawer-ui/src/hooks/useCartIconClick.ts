import { useEffect } from 'react';

export function useCartIconClick(onCartClick: () => void) {
  useEffect(() => {
    // Use event delegation on document to handle dynamically replaced elements
    const listener = (event: Event) => {
      const target = event.target as HTMLElement;
      
      // Find the closest element that matches our selectors
      const cartLink = target.closest('[href$="/cart"], [data-slidecart-open]');
      
      if (!cartLink) {
        return;
      }

      const href = cartLink.getAttribute('href');
      const isCartLink = href ? href.split('?')[0].indexOf('/cart') > -1 : false;
      const dontOpenCart = cartLink.getAttribute('data-slidecart-dont-open');
      
      if ((isCartLink || cartLink.hasAttribute('data-slidecart-open')) && dontOpenCart !== 'true') {
        event.preventDefault();
        event.stopPropagation();
        onCartClick();
      }
    };
    
    // Attach listener to document - this will work even after DOM replacements
    document.addEventListener('click', listener, true);

    return () => {
      document.removeEventListener('click', listener, true);
    };
  }, [onCartClick]);
}

