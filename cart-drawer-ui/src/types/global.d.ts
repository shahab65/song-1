import type { ICart } from './ICart';

declare global {
  interface Window {
    gami?: {
      cart?: ICart;
      checkoutButtonColor?: string | null;
      cartDrawerTitle?: string | null;
      /** Minimum cart `total_price` (smallest currency unit) for free shipping; omit or 0 to hide. */
      freeShippingThreshold?: number | null;
      /** When false, skip the free-shipping unlock viewport celebration. Default true if unset. */
      freeShippingCelebrationEnabled?: boolean | null;
    };
  }
}

export {};

