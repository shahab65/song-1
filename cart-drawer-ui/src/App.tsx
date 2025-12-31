import { useState, useCallback, useRef } from 'react';
import { useCartIconClick } from './hooks/useCartIconClick';
import { useAddToCart } from './hooks/useAddToCart';
import { CartDrawer } from './components/CartDrawer';
import type { AddToCartResponse } from './hooks/useCart';

// Change this to switch animation types:
// 'slide-right' | 'slide-left'
const DRAWER_ANIMATION_TYPE = 'slide-right';

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const cartRefetchRef = useRef<(() => void) | null>(null);
  const cartOptimisticUpdateRef = useRef<((data: AddToCartResponse) => void) | null>(null);

  const openCart = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleItemAdded = useCallback((addToCartResponse: AddToCartResponse) => {
    // Optimistically update cart state immediately
    if (cartOptimisticUpdateRef.current) {
      cartOptimisticUpdateRef.current(addToCartResponse);
    }
  }, []);

  const handleCartUpdated = useCallback(async () => {
    // Sync with real cart data in background
    if (cartRefetchRef.current) {
      await cartRefetchRef.current();
    }
  }, []);

  useCartIconClick(openCart);
  useAddToCart({ 
    onAddToCart: openCart,
    onCartUpdated: handleCartUpdated,
    onItemAdded: handleItemAdded,
  });

  return (
    <CartDrawer 
      isOpen={isOpen} 
      onClose={closeCart}
      animationType={DRAWER_ANIMATION_TYPE}
      onRefetchRef={cartRefetchRef}
      onOptimisticUpdateRef={cartOptimisticUpdateRef}
    />
  );
}

export default App;
