import styles from './CartDrawer.module.css';
import { useEffect, useState } from 'react';
import { useCartDrawer } from '../../hooks/useCartDrawer';
import type { ICart } from '../../types/ICart';
import { Product } from '../Product/Product';
import { RecommendedProductsCarousel } from '../RecommendedProduct/RecommendedProductsCarousel';
import { getRecommendedProducts, type IRecommendedProduct } from '../../utils/getRecommendedProduct';
import { FreeShippingProgress } from '../FreeShippingProgress/FreeShippingProgress';
import { deriveCartTotalMinor } from '../../utils/deriveCartTotalMinor';

type AnimationType = 'slide-right' | 'slide-left';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  animationType?: AnimationType;
  cart: ICart | null;
  error: Error | null;
  refetch: () => Promise<void>;
  title?: string;
  showOverlay?: boolean;
  preview?: boolean;
  checkoutButtonColor?: string;
  /** Minimum cart total (smallest currency unit) to show free-shipping progress; omit to hide. */
  freeShippingThresholdMinor?: number;
  /** Merchant toggle: show emoji celebration when free shipping unlocks. */
  freeShippingCelebrationEnabled?: boolean;
  /** Free-shipping bar colors (hex); defaults if omitted. */
  freeShippingProgressTrackColor?: string;
  freeShippingProgressFillColor?: string;
  freeShippingProgressUnlockedColor?: string;
}

export function CartDrawer({ isOpen, onClose, animationType = 'slide-right', cart, error, refetch, title = 'Cart', showOverlay = true, preview = false, checkoutButtonColor, freeShippingThresholdMinor, freeShippingCelebrationEnabled = true, freeShippingProgressTrackColor, freeShippingProgressFillColor, freeShippingProgressUnlockedColor }: CartDrawerProps) {
  const { isClosing, handleClose, shouldRender } = useCartDrawer({
    isOpen,
    onClose,
    animationDuration: 300,
    preview,
  });

  const [isMobile, setIsMobile] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<IRecommendedProduct[]>([]);

  // Detect mobile view (below 768px)
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch recommended products when drawer opens
  useEffect(() => {
    if (isOpen && recommendedProducts.length === 0) {
      getRecommendedProducts(5).then(setRecommendedProducts).catch(() => {
        // Silently handle errors
      });
    }
  }, [isOpen, recommendedProducts.length]);

  // Filter out products that are already in cart
  const availableRecommendedProducts = recommendedProducts.filter(product => {
    if (!cart) return true;
    return !cart.items.some(item => item.variant_id === product.variant_id);
  });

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
  
  // In preview mode, use static positioning with no animations
  const animationClass = preview ? '' : (isMobile 
    ? styles.slideBottom 
    : (animationType === 'slide-right' ? styles.slideRight : styles.slideLeft));
  const closingClass = preview ? '' : (isMobile
    ? (isClosing ? styles.slideBottomClosing : '')
    : (animationType === 'slide-right' 
      ? (isClosing ? styles.slideRightClosing : '')
      : (isClosing ? styles.slideLeftClosing : '')));
  const drawerClassName = `${styles.drawer} ${preview ? styles.drawerPreview : ''} ${animationClass} ${closingClass}`;

  return (
    <>
      {showOverlay && (
        <div 
          className={overlayClassName}
          onClick={handleClose}
        />
      )}
      <div className={drawerClassName}>
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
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
        {cart &&
          typeof freeShippingThresholdMinor === 'number' &&
          freeShippingThresholdMinor > 0 && (
            <FreeShippingProgress
              currentTotalMinor={deriveCartTotalMinor(cart)}
              thresholdMinor={freeShippingThresholdMinor}
              currency={cart.currency}
              celebrationEnabled={freeShippingCelebrationEnabled}
              trackColor={freeShippingProgressTrackColor}
              fillColor={freeShippingProgressFillColor}
              unlockedColor={freeShippingProgressUnlockedColor}
            />
          )}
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
            {availableRecommendedProducts.length > 0 && (
              <RecommendedProductsCarousel
                products={availableRecommendedProducts}
                currency={cart.currency}
                onAddToCart={refetch}
              />
            )}
            <div className={styles.total}>
              <span className={styles.totalLabel}>Total:</span>
              <span className={styles.totalPrice}>{formatPrice(cart.total_price, cart.currency)}</span>
            </div>
            <a
              href="/checkout"
              className={styles.checkoutButton}
              style={checkoutButtonColor ? { backgroundColor: checkoutButtonColor } : undefined}
            >
              Checkout
            </a>
          </div>
        )}
      </div>
    </>
  );
}

