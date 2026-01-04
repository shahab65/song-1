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
 * Fetch recommended products from Shopify
 * Returns an array of available products (up to limit)
 */
export async function getRecommendedProducts(limit: number = 5): Promise<IRecommendedProduct[]> {
  try {
    // Fetch products from Shopify's products.json endpoint
    const response = await fetch(`/products.json?limit=${limit * 2}`); // Fetch more to account for unavailable products
    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }
    const data = await response.json();
    
    if (!data.products || data.products.length === 0) {
      return [];
    }

    const recommendedProducts: IRecommendedProduct[] = [];

    for (const product of data.products) {
      if (recommendedProducts.length >= limit) break;

      const firstVariant = product.variants?.[0];
      
      if (!firstVariant || !firstVariant.available) {
        continue;
      }

      // Convert price from string (e.g., "10.00") to cents (e.g., 1000)
      const priceInCents = firstVariant.price ? Math.round(parseFloat(String(firstVariant.price)) * 100) : 0;
      const compareAtPriceInCents = firstVariant.compare_at_price 
        ? Math.round(parseFloat(String(firstVariant.compare_at_price)) * 100) 
        : null;

      recommendedProducts.push({
        id: product.id,
        title: product.title,
        handle: product.handle,
        price: priceInCents,
        compare_at_price: compareAtPriceInCents,
        image: product.images?.[0]?.src || '',
        variant_id: firstVariant.id,
        available: firstVariant.available,
      });
    }

    return recommendedProducts;
  } catch (error) {
    console.error('Error fetching recommended products:', error);
    return [];
  }
}

/**
 * Fetch a recommended product from Shopify (backward compatibility)
 * Returns the first available product or null if none found
 */
export async function getRecommendedProduct(): Promise<IRecommendedProduct | null> {
  const products = await getRecommendedProducts(1);
  return products.length > 0 ? products[0] : null;
}

