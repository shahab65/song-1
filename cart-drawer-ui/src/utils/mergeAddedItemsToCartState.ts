import type { ICart, ICartItem } from '../types/ICart';
import { sumLineItemsMinor } from './deriveCartTotalMinor';

export const mergeAddedItemsToCartState = (cartState: ICart, addedItems: ICartItem[]): ICart => {
    // Start with a copy of existing cart items
    const mergedItems = [...cartState.items];
    const newItems: ICartItem[] = [];

    // For each added item
    for (const addedItem of addedItems) {
        // Check if item with same key already exists in cart
        let found = false;
        for (let i = 0; i < mergedItems.length; i++) {
            if (mergedItems[i].key === addedItem.key) {
                // Replace quantity for existing item
                mergedItems[i].quantity = addedItem.quantity;
                found = true;
                break;
            }
        }
        
        // If not found, collect new item to add at start
        if (!found) {
            newItems.push(addedItem);
        }
    }

    // Prepend new items to the beginning of the list
    const finalItems = [...newItems, ...mergedItems];

    // Calculate total item count
    let totalItemCount = 0;
    for (const item of finalItems) {
        totalItemCount += item.quantity;
    }

    const mergedMinor = sumLineItemsMinor(finalItems);

    return {
        ...cartState,
        items: finalItems,
        item_count: totalItemCount,
        total_price: mergedMinor,
        items_subtotal_price: mergedMinor,
        original_total_price: mergedMinor,
    };
};