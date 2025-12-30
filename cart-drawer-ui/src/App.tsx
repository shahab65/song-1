import { useState, useCallback } from 'react';
import { useCartIconClick } from './hooks/useCartIconClick';
import { useAddToCart } from './hooks/useAddToCart';
import { CartDrawer } from './components/CartDrawer';

// Change this to switch animation types:
// 'slide-right' | 'slide-left'
const DRAWER_ANIMATION_TYPE = 'slide-right';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
  }, []);

  useCartIconClick(openCart);
  useAddToCart({ onAddToCart: openCart });

  return (
    <CartDrawer 
      isOpen={isOpen} 
      onClose={closeCart}
      animationType={DRAWER_ANIMATION_TYPE}
    />
  );
}

export default App;
