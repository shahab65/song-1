export interface IRecommendedProduct {
  id: number;
  title: string;
  handle: string;
  price: number;
  compare_at_price: number | null;
  image: string;
  variant_id: number;
  available: boolean;
}

/**
 * Fetch a recommended product from Shopify
 * Returns the first available product or null if none found
 */
export async function getRecommendedProduct(): Promise<IRecommendedProduct | null> {
  try {
    // Fetch products from Shopify's products.json endpoint
    const response = await fetch('/products.json?limit=1');
    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }
    const data = await response.json();
    
    if (!data.products || data.products.length === 0) {
      return null;
    }

    const product = data.products[0];
    const firstVariant = product.variants?.[0];
    
    if (!firstVariant || !firstVariant.available) {
      return null;
    }

    // Convert price from string (e.g., "10.00") to cents (e.g., 1000)
    const priceInCents = firstVariant.price ? Math.round(parseFloat(String(firstVariant.price)) * 100) : 0;
    const compareAtPriceInCents = firstVariant.compare_at_price 
      ? Math.round(parseFloat(String(firstVariant.compare_at_price)) * 100) 
      : null;

    return {
      id: product.id,
      title: product.title,
      handle: product.handle,
      price: priceInCents,
      compare_at_price: compareAtPriceInCents,
      image: product.images?.[0]?.src || '',
      variant_id: firstVariant.id,
      available: firstVariant.available,
    };
  } catch (error) {
    console.error('Error fetching recommended product:', error);
    return null;
  }
}

