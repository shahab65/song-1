/**
 * Renders the cart icon section with updated HTML from Shopify
 * @param cartSectionId - The section ID to update
 * @param sections - The sections object from the API response
 */
export function renderCartIcon(cartSectionId: string | null, sections: Record<string, string> | undefined): void {
  if (!cartSectionId) {
    return;
  }

  const sectionHtml = sections && sections[cartSectionId];
  if (sectionHtml) {
    const sectionContainer = document.getElementById(`shopify-section-${cartSectionId}`);
    if (sectionContainer) {
      // Replace the entire section (this updates the counter, ARIA, everything)
      sectionContainer.outerHTML = sectionHtml;
    } else {
      console.warn('No #shopify-section-cart-icon-bubble element found in DOM');
    }
  } else {
    console.warn('No cart-icon-bubble key in data.sections. Check your sections param & theme.');
  }
}

