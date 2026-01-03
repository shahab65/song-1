import styles from './Product.module.css';
import type { ICartItem } from '../../types/ICart';

interface ProductProps {
  item: ICartItem;
  currency: string;
}

export function Product({ item, currency }: ProductProps) {
  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price / 100);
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
          <span className={styles.quantity}>Qty: {item.quantity}</span>
        </div>
      </div>
    </div>
  );
}

