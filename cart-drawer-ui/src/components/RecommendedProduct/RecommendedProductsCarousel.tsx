import { useState } from 'react';
import styles from './RecommendedProductsCarousel.module.css';
import { RecommendedProductItem } from './RecommendedProductItem';
import type { IRecommendedProduct } from '../../utils/getRecommendedProduct';

interface RecommendedProductsCarouselProps {
  products: IRecommendedProduct[];
  currency: string;
  onAddToCart?: () => void;
}

export function RecommendedProductsCarousel({ products, currency, onAddToCart }: RecommendedProductsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (products.length === 0) {
    return null;
  }

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? products.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === products.length - 1 ? 0 : prev + 1));
  };

  const goToSlide = (index: number) => {
    if (index === currentIndex) return;
    setCurrentIndex(index);
  };

  const currentProduct = products[currentIndex];

  return (
    <div className={styles.carousel}>
      <div className={styles.header}>
        <h3 className={styles.title}>Recommended for you</h3>
        {products.length > 1 && (
          <div className={styles.indicators}>
            {products.map((_, index) => (
              <button
                key={index}
                className={`${styles.indicator} ${index === currentIndex ? styles.active : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
      <div className={styles.carouselContent}>
        {products.length > 1 && (
          <button
            className={styles.navButton}
            onClick={goToPrevious}
            aria-label="Previous product"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 15l-5-5 5-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        <div className={styles.productWrapper}>
          <div 
            key={currentIndex}
            className={styles.productSlide}
          >
            <RecommendedProductItem
              product={currentProduct}
              currency={currency}
              onAddToCart={onAddToCart}
            />
          </div>
        </div>
        {products.length > 1 && (
          <button
            className={styles.navButton}
            onClick={goToNext}
            aria-label="Next product"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 5l5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

