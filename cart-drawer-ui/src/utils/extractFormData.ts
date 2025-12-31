export interface AddToCartData {
    items: { id: number; quantity: number }[];
  }
  
  export function extractFormData(form: HTMLFormElement): AddToCartData | null {
    const idInput = form.querySelector<HTMLInputElement>("[name='id']");
    const id = idInput ? Number(idInput.value) : 0;
    if (id === 0) { 
      return null
    }
    
    let quantity = 1;
    const quantityInput = form.querySelector<HTMLInputElement>("[name='quantity']");
    
    if (quantityInput) {
      const quantityValue = Number(quantityInput.value);
      // Validate: must be a valid number and not 0
      if (!isNaN(quantityValue) && quantityValue !== 0) {
        quantity = quantityValue;
      }
    }
    
    return {
      items: [
        { id, quantity }
      ]
    }
  }
  