import { useEffect } from 'react';

import { extractFormData, type AddToCartData } from '../utils/extractFormData';
import type { ICartItem } from '../types/ICart';
import { discoverCartSectionId } from '../utils/discoverCartSectionId';

async function addToCart(payload: AddToCartData): Promise<ICartItem[]> {
  try {
 
const cartSectionId = discoverCartSectionId();
    const body = {
      items: payload.items,
      ...(cartSectionId && { sections: `${cartSectionId}` }),
    };

    const response = await fetch('/cart/add.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Failed to add to cart: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Item added to cart:', data);
if(cartSectionId){
    const sectionHtml = data.sections && data.sections[cartSectionId];
    if (sectionHtml) {
      const sectionContainer = document.getElementById(`shopify-section-${cartSectionId}`);
      if (sectionContainer) {
        // Replace the entire section (this updates the counter, ARIA, everything)
        sectionContainer.outerHTML = sectionHtml;
      } else {
        console.warn('No #shopify-section-cart-icon-bubble element found in DOM');
      }
    } else {
      console.warn('No cart-icon-bubble key in data.sections. Check your sections param & theme.');
    }
}
    return data.items;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
}


interface UseAddToCartOptions {
  openCart?: () => void | Promise<void>;
  onCartUpdated?: () => void | Promise<void>;
  optimisticCartUpdate?: (addToCartResponse: ICartItem[]) => void | Promise<void>;
}

export function useAddToCart({ openCart, onCartUpdated, optimisticCartUpdate }: UseAddToCartOptions = {}) {
  useEffect(() => {
    const handleSubmit = async (event: Event) => {
      const form = event.target as HTMLFormElement;
      
      // Check if form matches our selectors
      const action = form.getAttribute('action') || '';
      const hasCartAction = action.endsWith('/cart/add');
      const hasSlideCartForm = form.hasAttribute('data-slidecart-form');
      
      if (!hasCartAction && !hasSlideCartForm) {
        return;
      }

      // Check if submit button is disabled
      const submitButton = form.querySelector<HTMLButtonElement | HTMLInputElement>(
        '[type="submit"]'
      );
      
      if (submitButton?.getAttribute('aria-disabled') === 'true') {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const payload = extractFormData(form);
      if (!payload) {
        console.warn('No valid product ID found in form');
        return;
      }

      try {
        const addToCartResponse = await addToCart(payload);
        
        // Optimistically update cart with the response data, then open drawer immediately
        if (optimisticCartUpdate) {
           optimisticCartUpdate(addToCartResponse);
        }
        
        // Open cart drawer immediately (cart state already updated optimistically)
        if (openCart) {
           openCart();
        }
        
        // Sync with real cart data in background
        if (onCartUpdated) {
          // Don't await - let it run in background
          onCartUpdated().catch((err) => {
            console.error('Failed to sync cart:', err);
          });
        }
        

      } catch (error) {
        console.error('Failed to add item to cart:', error);
      }
    };

    // Use event delegation on document
    document.addEventListener('submit', handleSubmit, true);

    return () => {
      document.removeEventListener('submit', handleSubmit, true);
    };
  }, [openCart, onCartUpdated, optimisticCartUpdate]);
}

