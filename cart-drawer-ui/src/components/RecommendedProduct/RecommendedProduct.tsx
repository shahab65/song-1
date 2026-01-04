import { useState } from 'react';
import styles from './RecommendedProduct.module.css';
import { addToCart } from '../../utils/cart';
import type { IRecommendedProduct } from '../../utils/getRecommendedProduct';

interface RecommendedProductProps {
  product: IRecommendedProduct;
  currency: string;
  onAddToCart?: () => void;
}

export function RecommendedProduct({ product, currency, onAddToCart }: RecommendedProductProps) {
  const [isAdding, setIsAdding] = useState(false);

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price / 100);
  };

  const handleAddToCart = async () => {
    if (isAdding || !product.available) return;

    setIsAdding(true);
    try {
      const formData = new FormData();
      formData.append('id', product.variant_id.toString());
      formData.append('quantity', '1');

      await addToCart(formData);
      onAddToCart?.();
    } catch (error) {
      console.error('Failed to add product to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className={styles.recommendedProduct}>
      <div className={styles.header}>
        <h3 className={styles.title}>Recommended for you</h3>
      </div>
      <div className={styles.product}>
        {product.image && (
          <div className={styles.imageWrapper}>
            <div className={styles.image}>
              <img src={product.image} alt={product.title} />
            </div>
          </div>
        )}
        <div className={styles.details}>
          <h4 
            className={styles.productTitle}
            onClick={() => window.location.href = `/products/${product.handle}`}
          >
            {product.title}
          </h4>
          <div className={styles.priceRow}>
            <span className={styles.price}>{formatPrice(product.price, currency)}</span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className={styles.comparePrice}>
                {formatPrice(product.compare_at_price, currency)}
              </span>
            )}
          </div>
          <button
            className={styles.addButton}
            onClick={handleAddToCart}
            disabled={isAdding || !product.available}
            aria-label={`Add ${product.title} to cart`}
            title="Add to Cart"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 4v8M4 8h8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

