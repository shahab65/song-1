import './CartDrawer.css';
import { useCartDrawer } from '../hooks/useCartDrawer';

type AnimationType = 'slide-right' | 'slide-left';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  animationType?: AnimationType;
}

export function CartDrawer({ isOpen, onClose, animationType = 'slide-right' }: CartDrawerProps) {
  const { isClosing, handleClose, shouldRender } = useCartDrawer({
    isOpen,
    onClose,
    animationDuration: 300,
  });

  if (!shouldRender) return null;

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

