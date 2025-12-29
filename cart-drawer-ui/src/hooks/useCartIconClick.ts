import { useEffect } from 'react';

export function useCartIconClick(onCartClick: () => void) {
  useEffect(() => {
    const elements = document.querySelectorAll('[href$="/cart"], [data-slidecart-open]');
    const listeners: Array<{ element: Element; listener: EventListener }> = [];

    elements.forEach((element) => {
      const listener = (event: Event) => {
        const href = element.getAttribute('href');
        const isCartLink = href ? href.split('?')[0].indexOf('/cart') > -1 : false;
        const dontOpenCart = element.getAttribute('data-slidecart-dont-open');
        
        if ((isCartLink || element.hasAttribute('data-slidecart-open')) && dontOpenCart !== 'true') {
          event.preventDefault();
          event.stopPropagation();
          onCartClick();
        }
      };
      
      element.addEventListener('click', listener);
      listeners.push({ element, listener });
    });

    return () => {
      listeners.forEach(({ element, listener }) => {
        element.removeEventListener('click', listener);
      });
    };
  }, [onCartClick]);
}

