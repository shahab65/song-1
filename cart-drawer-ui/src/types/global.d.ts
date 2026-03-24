import type { ICart } from './ICart';

declare global {
  interface Window {
    gami?: {
      cart?: ICart;
      checkoutButtonColor?: string | null;
      cartDrawerTitle?: string | null;
    };
  }
}

export {};

