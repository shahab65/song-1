import { useEffect, useLayoutEffect, useState, useRef } from 'react';
import './CartDrawer.css';

type AnimationType = 'slide-right' | 'slide-left';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  animationType?: AnimationType;
}

export function CartDrawer({ isOpen, onClose, animationType = 'slide-right' }: CartDrawerProps) {
  const [isClosing, setIsClosing] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  // Handle body overflow
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isOpen]);

  // Reset closing state when drawer opens (necessary for animation state)
  // Using useLayoutEffect to synchronize with visual updates
  useLayoutEffect(() => {
    if (isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    timeoutRef.current = window.setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300); // Match animation duration
  };

  if (!isOpen && !isClosing) return null;

  return (
    <>
      <div 
        className={`cart-drawer-overlay ${isClosing ? 'cart-drawer-overlay-closing' : ''}`}
        onClick={handleClose}
      />
      <div className={`cart-drawer cart-drawer-${animationType} ${isClosing ? `cart-drawer-${animationType}-closing` : ''}`}>
        <div className="cart-drawer-header">
          <button onClick={handleClose} className="cart-drawer-close">Close</button>
        </div>
        <div className="cart-drawer-content">
          Cart drawer content here
        </div>
      </div>
    </>
  );
}

