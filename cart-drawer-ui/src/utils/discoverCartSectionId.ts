export function discoverCartSectionId() {
    // Try to find the cart icon by id or common selectors
    const cartIcon =
      document.getElementById('cart-icon-bubble') ||
      document.querySelector('[data-cart-icon-bubble], .header__icon--cart');
  
    if (!cartIcon) return null;
  
    // The cart icon should live inside a .shopify-section wrapper
    const sectionEl = cartIcon.closest('.shopify-section');
    if (!sectionEl || !sectionEl.id) return null;
  
    // sectionEl.id is like "shopify-section-sections--23751164854608__header"
    const prefix = 'shopify-section-';
    if (!sectionEl.id.startsWith(prefix)) return null;
  
    const sectionId = sectionEl.id.slice(prefix.length); // "sections--2375...__header"
    return sectionId;
  }
  