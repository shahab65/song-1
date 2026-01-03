import type { ICart, ICartItem } from '../../types/ICart';
import { discoverCartSectionId } from '../discoverCartSectionId';
import { renderCartIcon } from './renderCartIcon';

export interface AddToCartData {
  items: { id: number; quantity: number }[];
}

/**
 * Fetch the current cart
 */
export async function getCart(): Promise<ICart> {
  try {
    const response = await fetch('/cart.js');
    if (!response.ok) {
      throw new Error(`Failed to fetch cart: ${response.statusText}`);
    }
    const cartData = await response.json();
    return cartData;
  } catch (error) {
    console.error('Error fetching cart:', error);
    throw error;
  }
}

/**
 * Add items to cart
 */
export async function addToCart(payload: AddToCartData): Promise<ICartItem[]> {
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

    // Update cart icon section if available
    renderCartIcon(cartSectionId, data.sections);

    return data.items;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
}

/**
 * Update cart item quantity
 * Set quantity to 0 to remove the item
 */
export async function updateCartItemQuantity(key: string, quantity: number): Promise<void> {
  try {
    const cartSectionId = discoverCartSectionId();
    const body = {
      updates: {
        [key]: quantity
      },
      ...(cartSectionId && { sections: `${cartSectionId}` }),
    };

    const response = await fetch('/cart/update.js', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Failed to update cart: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Cart updated:', data);

    // Update cart icon section if available
    renderCartIcon(cartSectionId, data.sections);
  } catch (error) {
    console.error('Error updating cart:', error);
    throw error;
  }
}

/**
 * Delete a cart item by setting its quantity to 0
 */
export async function deleteCartItem(key: string): Promise<void> {
  return updateCartItemQuantity(key, 0);
}

