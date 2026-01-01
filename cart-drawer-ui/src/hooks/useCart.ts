import { useState, useCallback } from 'react';
import { mergeAddedItemsToCartState } from '../utils/mergeAddedItemsToCartState';
import type { ICart, ICartItem } from '../types/ICart';

export interface CartItem {
  id: number;
  product_id: number;
  variant_id: number;
  title: string;
  price: number;
  quantity: number;
  image: string;
  properties: Record<string, any>;
  variant_title?: string;
  product_title?: string;
}
// instead of this use types in the types/ICart.ts file. this must be removed.
export interface AddToCartResponse {
  items: CartItem[];
  item_count: number;
  total_price: number;
  original_total_price?: number;
  currency: string;
  [key: string]: unknown;
}

// Get initial cart from window.gami.cart if available
function getInitialCart(): ICart | null {
  if (typeof window !== 'undefined' && window.gami?.cart) {
    return window.gami.cart;
  }
  return null;
}

export function useCart() {
  const [cart, setCart] = useState<ICart | null>(getInitialCart);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/cart.js');
      if (!response.ok) {
        throw new Error(`Failed to fetch cart: ${response.statusText}`);
      }
      const cartData = await response.json();
      setCart(cartData);
      return cartData;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      console.error('Error fetching cart:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);
console.log('cart#####', cart)
  // Optimistically update cart with data from /cart/add.js response
  const updateCartOptimistically = useCallback((addToCartResponse: ICartItem[]) => {
    console.log('addToCartResponse', addToCartResponse);
    setCart((currentCart) => {
      console.log('cart', currentCart);
      if (currentCart && addToCartResponse) {
        return mergeAddedItemsToCartState(currentCart, addToCartResponse);
      }
      return currentCart;
    });
  }, []);

  return { cart, loading, error, refetch: fetchCart, updateCartOptimistically };
}

