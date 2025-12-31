import type { ICart } from './ICart';

declare global {
  interface Window {
    gami?: {
      cart?: ICart;
    };
  }
}

export {};

