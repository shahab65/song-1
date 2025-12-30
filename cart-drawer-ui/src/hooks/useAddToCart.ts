import { useEffect } from 'react';

interface AddToCartData {
  id: number;
  quantity: number;
}

function extractFormData(form: HTMLFormElement): AddToCartData {
  const idInput = form.querySelector<HTMLInputElement>("[name='id']");
  const id = idInput ? Number(idInput.value) : 0;
  
  let quantity = 1;
  const quantityInput = form.querySelector<HTMLInputElement>("[name='quantity']");
  
  if (quantityInput) {
    const quantityValue = Number(quantityInput.value);
    // Validate: must be a valid number and not 0
    if (!isNaN(quantityValue) && quantityValue !== 0) {
      quantity = quantityValue;
    }
  }
  
  return { id, quantity };
}

async function addToCart(id: number, quantity: number): Promise<void> {
  try {
    const formData = new FormData();
    formData.append('id', id.toString());
    formData.append('quantity', quantity.toString());

    const response = await fetch('/cart/add.js', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Failed to add to cart: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Item added to cart:', data);
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
}

declare global {
  interface Window {
    SLIDECART_ADD_TO_CART?: (data: { id: number; quantity: number }) => void;
  }
}

interface UseAddToCartOptions {
  onAddToCart?: () => void;
}

export function useAddToCart({ onAddToCart }: UseAddToCartOptions = {}) {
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

      const { id, quantity } = extractFormData(form);

      if (id === 0) {
        console.warn('No valid product ID found in form');
        return;
      }

      try {
        await addToCart(id, quantity);
        
        // Open cart drawer after successful add
        if (onAddToCart) {
          onAddToCart();
        }
        
        // Trigger custom event for other parts of the app
        if (window.SLIDECART_ADD_TO_CART) {
          window.SLIDECART_ADD_TO_CART({
            id,
            quantity,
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
  }, [onAddToCart]);
}

