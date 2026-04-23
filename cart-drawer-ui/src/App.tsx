import { useState, useCallback, useEffect } from "react";
import { useCartIconClick } from "./hooks/useCartIconClick";
import { useAddToCart } from "./hooks/useAddToCart";
import { useCart } from "./hooks/useCart";
import { CartDrawer } from "./components/CartDrawer/CartDrawer";
import type { ICartItem } from "./types/ICart";
import { fetchFreeShippingCelebrationEnabled } from "./utils/fetchFreeShippingCelebrationSetting";
import { parseGamiCelebrationFlag } from "./utils/parseGamiCelebrationFlag";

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

  const [freeShippingCelebrationEnabled, setFreeShippingCelebrationEnabled] =
    useState(() =>
      parseGamiCelebrationFlag(window.gami?.freeShippingCelebrationEnabled),
    );

  useEffect(() => {
    let cancelled = false;
    fetchFreeShippingCelebrationEnabled().then((v) => {
      if (!cancelled && v !== null) setFreeShippingCelebrationEnabled(v);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      fetchFreeShippingCelebrationEnabled().then((v) => {
        if (v !== null) setFreeShippingCelebrationEnabled(v);
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") sync();
    };
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (cart == null) return;
    let cancelled = false;
    fetchFreeShippingCelebrationEnabled().then((v) => {
      if (!cancelled && v !== null) setFreeShippingCelebrationEnabled(v);
    });
    return () => {
      cancelled = true;
    };
  }, [cart]);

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
    />
  );
}

export default App;
