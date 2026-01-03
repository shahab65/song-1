import { useState } from 'react';
import styles from './Product.module.css';
import type { ICartItem } from '../../types/ICart';
import { updateCartItemQuantity, deleteCartItem } from '../../utils/cart';

interface ProductProps {
  item: ICartItem;
  currency: string;
  onQuantityChange?: () => void;
}

export function Product({ item, currency, onQuantityChange }: ProductProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price / 100);
  };

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 0) return;
    
    setIsUpdating(true);
    try {
      await updateCartItemQuantity(item.key, newQuantity);
      onQuantityChange?.();
    } catch (error) {
      console.error('Failed to update quantity:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDecrease = () => {
    handleQuantityChange(item.quantity - 1);
  };

  const handleIncrease = () => {
    handleQuantityChange(item.quantity + 1);
  };

  const handleDelete = async () => {
    setIsUpdating(true);
    try {
      await deleteCartItem(item.key);
      onQuantityChange?.();
    } catch (error) {
      console.error('Failed to delete item:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={styles.item}>
      <div className={styles.image}>
        {item.image && (
          <img src={item.image} alt={item.title} />
        )}
      </div>
      <div className={styles.details}>
        <h3 className={styles.title}>{item.title}</h3>
        {item.variant_title && (
          <p className={styles.variant}>{item.variant_title}</p>
        )}
        <div className={styles.priceQuantity}>
          <span className={styles.price}>{formatPrice(item.price * item.quantity, currency)}</span>
          <div className={styles.controlsRow}>
            <div className={styles.quantityControls}>
              <button
                className={styles.quantityButton}
                onClick={handleDecrease}
                disabled={isUpdating}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className={styles.quantity}>{item.quantity}</span>
              <button
                className={styles.quantityButton}
                onClick={handleIncrease}
                disabled={isUpdating}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              className={styles.deleteButton}
              onClick={handleDelete}
              disabled={isUpdating}
              aria-label="Delete item"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1m1 0v9a1 1 0 01-1 1H5a1 1 0 01-1-1V4h8zM6 7v5M10 7v5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

