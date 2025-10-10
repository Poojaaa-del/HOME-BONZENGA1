import React from 'react';

/**
 * Utility function to update the quantity of any item in a state array
 * @param items - Current array of items
 * @param setItems - State setter function for the items array
 * @param itemId - ID of the item to update
 * @param newQuantity - New quantity value
 */
export const updateQuantity = (
  items: any[],
  setItems: React.Dispatch<React.SetStateAction<any[]>>,
  itemId: string,
  newQuantity: number
) => {
  setItems(prev =>
    prev.map(item =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    )
  );
};
