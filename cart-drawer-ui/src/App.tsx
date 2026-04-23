import { useState, useCallback } from "react";
import { useCartIconClick } from "./hooks/useCartIconClick";
import { useAddToCart } from "./hooks/useAddToCart";
import { useCart } from "./hooks/useCart";
import { CartDrawer } from "./components/CartDrawer/CartDrawer";
import type { ICartItem } from "./types/ICart";
import { parseGamiCelebrationFlag } from "./utils/parseGamiCelebrationFlag";
import { parseGamiFreeShippingBarColors } from "./utils/parseGamiFreeShippingBarColors";
import { parseGamiThresholdMinor } from "./utils/parseGamiThresholdMinor";

// Change this to switch animation types:
// 'slide-right' | 'slide-left'
const DRAWER_ANIMATION_TYPE = "slide-right";

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const { cart, error, refetch, updateCartOptimistically } = useCart();
  const checkoutButtonColor = window.gami?.checkoutButtonColor ?? undefined;
  const drawerTitle = window.gami?.cartDrawerTitle?.trim() || "Cart";
  const freeShippingThresholdMinor = parseGamiThresholdMinor(
    window.gami?.freeShippingThreshold,
  );
  const freeShippingCelebrationEnabled = parseGamiCelebrationFlag(
    window.gami?.freeShippingCelebrationEnabled,
  );
  const {
    trackColor: freeShippingProgressTrackColor,
    fillColor: freeShippingProgressFillColor,
    unlockedColor: freeShippingProgressUnlockedColor,
  } = parseGamiFreeShippingBarColors();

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
      freeShippingCelebrationEnabled={freeShippingCelebrationEnabled}
      freeShippingProgressTrackColor={freeShippingProgressTrackColor}
      freeShippingProgressFillColor={freeShippingProgressFillColor}
      freeShippingProgressUnlockedColor={freeShippingProgressUnlockedColor}
    />
  );
}

export default App;
