import { useState, useCallback } from 'react';
import { useCartIconClick } from './hooks/useCartIconClick';
import { useAddToCart } from './hooks/useAddToCart';
import { useCart } from './hooks/useCart';
import { CartDrawer } from './components/CartDrawer';
import type { AddToCartResponse } from './hooks/useCart';

// Change this to switch animation types:
// 'slide-right' | 'slide-left'
const DRAWER_ANIMATION_TYPE = 'slide-right';

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const { cart, error, refetch, updateCartOptimistically } = useCart();

  const openCart = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleOptimisticCartUpdate = useCallback((addToCartResponse: AddToCartResponse) => {
    // Optimistically update cart state immediately
    updateCartOptimistically(addToCartResponse);
  }, [updateCartOptimistically]);

  const handleCartUpdated = useCallback(async () => {
    // Sync with real cart data in background
    await refetch();
  }, [refetch]);

  useCartIconClick(openCart);
  useAddToCart({ 
    onOpenCart: openCart,
    onCartUpdated: handleCartUpdated,
    onOptimisticCartUpdate: handleOptimisticCartUpdate,
  });

  return (
    <CartDrawer 
      isOpen={isOpen} 
      onClose={closeCart}
      animationType={DRAWER_ANIMATION_TYPE}
      cart={cart}
      error={error}
      refetch={refetch}
    />
  );
}

export default App;
