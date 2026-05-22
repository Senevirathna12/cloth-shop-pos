const API_BASE_URL = 'http://localhost:5000/api';

export const itemService = {
  /**
   * Create a new store item and generate its barcode
   */
  createItem: async (itemData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to create item.');
      return data;
    } catch (error) {
      console.error('API Error (createItem):', error.message);
      throw error;
    }
  },

  /**
   * Look up a single item using the hardware barcode scanner value
   */
  getItemByBarcode: async (barcode) => {
    try {
      const response = await fetch(`${API_BASE_URL}/items/barcode/${barcode.trim()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Product not found.');
      return data;
    } catch (error) {
      console.error('API Error (getItemByBarcode):', error.message);
      throw error;
    }
  },

  /**
   * Fetch all registered products for inventory tracking
   */
  getAllItems: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/items`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch inventory.');
      return data;
    } catch (error) {
      console.error('API Error (getAllItems):', error.message);
      throw error;
    }
  },

  // Append these two functions inside the itemService block in frontend/src/services/api.js

  /**
   * Update an item's stock quantity directly by database ID
   */
  updateStock: async (id, stockQuantity) => {
    try {
      const response = await fetch(`http://localhost:5000/api/items/${id}/stock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stockQuantity }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update stock count.');
      return data;
    } catch (error) {
      console.error('API Error (updateStock):', error.message);
      throw error;
    }
  },

  /**
   * Remove a product completely from the cloud inventory records
   */
  deleteItem: async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/items/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to delete item.');
      return data;
    } catch (error) {
      console.error('API Error (deleteItem):', error.message);
      throw error;
    }
  }
};