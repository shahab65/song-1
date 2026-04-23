import { useState, useCallback } from "react";
import { useCartIconClick } from "./hooks/useCartIconClick";
import { useAddToCart } from "./hooks/useAddToCart";
import { useCart } from "./hooks/useCart";
import { CartDrawer } from "./components/CartDrawer/CartDrawer";
import type { ICartItem } from "./types/ICart";

// Change this to switch animation types:
// 'slide-right' | 'slide-left'
const DRAWER_ANIMATION_TYPE = "slide-right";

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const { cart, error, refetch, updateCartOptimistically } = useCart();
  const checkoutButtonColor = window.gami?.checkoutButtonColor ?? undefined;
  const drawerTitle = window.gami?.cartDrawerTitle?.trim() || "Cart";
  const rawThreshold = window.gami?.freeShippingThreshold;
  const parsedThreshold =
    typeof rawThreshold === "number"
      ? rawThreshold
      : typeof rawThreshold === "string"
        ? parseInt(rawThreshold, 10)
        : NaN;
  const freeShippingThresholdMinor =
    Number.isFinite(parsedThreshold) && parsedThreshold > 0
      ? Math.floor(parsedThreshold)
      : undefined;

  const openCart = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleOptimisticCartUpdate = useCallback(
    (addToCartResponse: ICartItem[]) => {
      // Optimistically update cart state immediately
      updateCartOptimistically(addToCartResponse);
    },
    [updateCartOptimistically],
  );

  const handleCartUpdated = useCallback(async () => {
    // Sync with real cart data in background
    await refetch();
  }, [refetch]);

  const refetchCart = useCallback(async () => {
    await refetch();
  }, [refetch]);

  useCartIconClick(openCart);
  useAddToCart({
    openCart: openCart,
    onCartUpdated: handleCartUpdated,
    optimisticCartUpdate: handleOptimisticCartUpdate,
  });
  return (
    <CartDrawer
      isOpen={isOpen}
      onClose={closeCart}
      animationType={DRAWER_ANIMATION_TYPE}
      cart={cart}
      error={error}
      refetch={refetchCart}
      title={drawerTitle}
      checkoutButtonColor={checkoutButtonColor}
      freeShippingThresholdMinor={freeShippingThresholdMinor}
    />
  );
}

export default App;
