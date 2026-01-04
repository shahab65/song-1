import styles from './CartDrawer.module.css';
import { useEffect, useState } from 'react';
import { useCartDrawer } from '../../hooks/useCartDrawer';
import type { ICart } from '../../types/ICart';
import { Product } from '../Product/Product';
import { RecommendedProduct } from '../RecommendedProduct/RecommendedProduct';
import { getRecommendedProduct, type IRecommendedProduct } from '../../utils/getRecommendedProduct';

type AnimationType = 'slide-right' | 'slide-left';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  animationType?: AnimationType;
  cart: ICart | null;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function CartDrawer({ isOpen, onClose, animationType = 'slide-right', cart, error, refetch }: CartDrawerProps) {
  const { isClosing, handleClose, shouldRender } = useCartDrawer({
    isOpen,
    onClose,
    animationDuration: 300,
  });

  const [isMobile, setIsMobile] = useState(false);
  const [recommendedProduct, setRecommendedProduct] = useState<IRecommendedProduct | null>(null);

  // Detect mobile view (below 768px)
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch recommended product when drawer opens
  useEffect(() => {
    if (isOpen && !recommendedProduct) {
      getRecommendedProduct().then(setRecommendedProduct).catch(() => {
        // Silently handle errors
      });
    }
  }, [isOpen, recommendedProduct]);

  // Check if recommended product is already in cart
  const isRecommendedProductInCart = recommendedProduct && cart
    ? cart.items.some(item => item.variant_id === recommendedProduct.variant_id)
    : false;

  // Only show recommended product if it's not in cart
  const shouldShowRecommendedProduct = recommendedProduct && !isRecommendedProductInCart;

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

  const overlayClassName = `${styles.overlay} ${isClosing ? styles.overlayClosing : ''}`;
  
  // Use bottom slide on mobile, otherwise use the specified animation type
  const animationClass = isMobile 
    ? styles.slideBottom 
    : (animationType === 'slide-right' ? styles.slideRight : styles.slideLeft);
  const closingClass = isMobile
    ? (isClosing ? styles.slideBottomClosing : '')
    : (animationType === 'slide-right' 
      ? (isClosing ? styles.slideRightClosing : '')
      : (isClosing ? styles.slideLeftClosing : ''));
  const drawerClassName = `${styles.drawer} ${animationClass} ${closingClass}`;

  return (
    <>
      <div 
        className={overlayClassName}
        onClick={handleClose}
      />
      <div className={drawerClassName}>
        <div className={styles.header}>
          <h2 className={styles.title}>Cart</h2>
          <button onClick={handleClose} className={styles.close} aria-label="Close cart">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M7 7l6 6M13 7l-6 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className={styles.content}>
          {error && <div className={styles.error}>Error: {error.message}</div>}
          {cart ? (
            <>
              {cart.item_count === 0 ? (
                <div className={styles.empty}>
                  <p>Your cart is empty</p>
                </div>
              ) : (
                <div className={styles.items}>
                  {cart.items.map((item) => (
                    <Product 
                      key={item.id} 
                      item={item} 
                      currency={cart.currency}
                      onQuantityChange={refetch}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className={styles.empty}>
              <p>Your cart is empty</p>
            </div>
          )}
        </div>
        {cart && cart.item_count > 0 && (
          <div className={styles.footer}>
            {shouldShowRecommendedProduct && (
              <RecommendedProduct
                product={recommendedProduct}
                currency={cart.currency}
                onAddToCart={refetch}
              />
            )}
            <div className={styles.total}>
              <span className={styles.totalLabel}>Total:</span>
              <span className={styles.totalPrice}>{formatPrice(cart.total_price, cart.currency)}</span>
            </div>
            <a href="/checkout" className={styles.checkoutButton}>
              Checkout
            </a>
          </div>
        )}
      </div>
    </>
  );
}

