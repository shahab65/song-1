import { useEffect, useLayoutEffect, useState, useRef } from 'react';

interface UseCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  animationDuration?: number;
  preview?: boolean;
}

export function useCartDrawer({ isOpen, onClose, animationDuration = 300, preview = false }: UseCartDrawerProps) {
  const [isClosing, setIsClosing] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  // Handle body overflow (skip in preview mode)
  useEffect(() => {
    if (preview) return;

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
  }, [isOpen, preview]);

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
    }, animationDuration);
  };

  const shouldRender = isOpen || isClosing;

  return {
    isClosing,
    handleClose,
    shouldRender,
  };
}


