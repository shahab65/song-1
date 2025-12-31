import './CartDrawer.css';
import { useEffect } from 'react';
import { useCartDrawer } from '../hooks/useCartDrawer';
import { useCart } from '../hooks/useCart';
import type { AddToCartResponse } from '../hooks/useCart';

type AnimationType = 'slide-right' | 'slide-left';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  animationType?: AnimationType;
  onRefetchRef?: React.MutableRefObject<(() => void) | null>;
  onOptimisticUpdateRef?: React.MutableRefObject<((data: AddToCartResponse) => void) | null>;
}

export function CartDrawer({ isOpen, onClose, animationType = 'slide-right', onRefetchRef, onOptimisticUpdateRef }: CartDrawerProps) {
  const { isClosing, handleClose, shouldRender } = useCartDrawer({
    isOpen,
    onClose,
    animationDuration: 300,
  });

  const { cart, error, refetch, updateCartOptimistically } = useCart();

  // Expose refetch function to parent via ref
  useEffect(() => {
    if (onRefetchRef) {
      onRefetchRef.current = refetch;
    }
    return () => {
      if (onRefetchRef) {
        onRefetchRef.current = null;
      }
    };
  }, [refetch, onRefetchRef]);

  // Expose optimistic update function to parent via ref
  useEffect(() => {
    if (onOptimisticUpdateRef) {
      onOptimisticUpdateRef.current = updateCartOptimistically;
    }
    return () => {
      if (onOptimisticUpdateRef) {
        onOptimisticUpdateRef.current = null;
      }
    };
  }, [updateCartOptimistically, onOptimisticUpdateRef]);

  // Refetch cart when drawer opens (for cart icon clicks)
  // This runs silently in background, won't show loading state
  useEffect(() => {
    if (isOpen) {
      refetch().catch(() => {
        // Silently handle errors, error state will be shown if needed
      });
    }
  }, [isOpen, refetch]);

  if (!shouldRender) return null;

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price / 100);
  };

  return (
    <>
      <div 
        className={`cart-drawer-overlay ${isClosing ? 'cart-drawer-overlay-closing' : ''}`}
        onClick={handleClose}
      />
      <div className={`cart-drawer cart-drawer-${animationType} ${isClosing ? `cart-drawer-${animationType}-closing` : ''}`}>
        <div className="cart-drawer-header">
          <h2 className="cart-drawer-title">Cart</h2>
          <button onClick={handleClose} className="cart-drawer-close">Close</button>
        </div>
        <div className="cart-drawer-content">
          {error && <div className="cart-error">Error: {error.message}</div>}
          {cart ? (
            <>
              {cart.item_count === 0 ? (
                <div className="cart-empty">
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <>
                  <div className="cart-items">
                    {cart.items.map((item) => (
                      <div key={item.id} className="cart-item">
                        <div className="cart-item-image">
                          {item.image && (
                            <img src={item.image} alt={item.title} />
                          )}
                        </div>
                        <div className="cart-item-details">
                          <h3 className="cart-item-title">{item.title}</h3>
                          {item.variant_title && (
                            <p className="cart-item-variant">{item.variant_title}</p>
                          )}
                          <div className="cart-item-price-quantity">
                            <span className="cart-item-price">{formatPrice(item.price * item.quantity, cart.currency)}</span>
                            <span className="cart-item-quantity">Qty: {item.quantity}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="cart-footer">
                    <div className="cart-total">
                      <span className="cart-total-label">Total:</span>
                      <span className="cart-total-price">{formatPrice(cart.total_price, cart.currency)}</span>
                    </div>
                    <a href="/cart" className="cart-checkout-button">
                      Checkout
                    </a>
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="cart-empty">
              <p>Your cart is empty</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

