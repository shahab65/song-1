import { useState, useEffect, useRef } from 'react';
import styles from './QuantitySelector.module.css';

interface QuantitySelectorProps {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onQuantityChange?: (newQuantity: number) => void;
  disabled?: boolean;
}

export function QuantitySelector({ quantity, onDecrease, onIncrease, onQuantityChange, disabled }: QuantitySelectorProps) {
  const [inputValue, setInputValue] = useState(quantity.toString());
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update input value when quantity prop changes (from external updates)
  useEffect(() => {
    setInputValue(quantity.toString());
  }, [quantity]);

  // Debounced quantity change handler
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const currentValue = parseInt(inputValue, 10);
    
    // Only update if value is valid and different from current quantity
    if (!isNaN(currentValue) && currentValue > 0 && currentValue !== quantity && onQuantityChange) {
      debounceTimerRef.current = setTimeout(() => {
        onQuantityChange(currentValue);
      }, 500);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [inputValue, quantity, onQuantityChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty input temporarily while user is typing
    if (value === '' || /^\d+$/.test(value)) {
      setInputValue(value);
    }
  };

  const handleInputBlur = () => {
    // On blur, ensure we have a valid value
    const numValue = parseInt(inputValue, 10);
    if (isNaN(numValue) || numValue < 1) {
      setInputValue(quantity.toString());
    } else if (numValue !== quantity && onQuantityChange) {
      onQuantityChange(numValue);
    }
  };

  return (
    <div className={styles.controls}>
      <button
        className={styles.button}
        onClick={onDecrease}
        disabled={disabled}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="text"
        className={styles.quantity}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        disabled={disabled}
        aria-label="Quantity"
        inputMode="numeric"
      />
      <button
        className={styles.button}
        onClick={onIncrease}
        disabled={disabled}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}

