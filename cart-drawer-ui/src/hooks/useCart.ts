import { useState, useEffect, useCallback } from 'react';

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

export interface Cart {
  items: CartItem[];
  item_count: number;
  total_price: number;
  original_total_price: number;
  currency: string;
}

export interface AddToCartResponse {
  items: CartItem[];
  item_count: number;
  total_price: number;
  original_total_price?: number;
  currency: string;
  [key: string]: unknown;
}

export function useCart() {
  const [cart, setCart] = useState<Cart | null>(null);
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

  // Optimistically update cart with data from /cart/add.js response
  const updateCartOptimistically = useCallback((addToCartResponse: AddToCartResponse) => {
    // The /cart/add.js response contains the full cart state
    if (addToCartResponse && addToCartResponse.items) {
      setCart({
        items: addToCartResponse.items || [],
        item_count: addToCartResponse.item_count || 0,
        total_price: addToCartResponse.total_price || 0,
        original_total_price: addToCartResponse.original_total_price || addToCartResponse.total_price || 0,
        currency: addToCartResponse.currency || 'USD',
      });
    }
  }, []);

  return { cart, loading, error, refetch: fetchCart, updateCartOptimistically };
}

