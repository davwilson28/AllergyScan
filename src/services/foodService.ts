/**
 * Service to interact with the Open Food Facts API
 */

export interface ProductData {
  name: string;
  brand: string;
  ingredients: string;
  imageUrl: string;
  barcode: string;
}

export class FoodServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FoodServiceError';
  }
}

/**
 * Fetches product data from Open Food Facts API
 * @param barcode The barcode string to look up
 * @returns Promise with product data
 * @throws FoodServiceError if product not found or API error
 */
export async function fetchProductByBarcode(barcode: string): Promise<ProductData> {
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
    
    if (!response.ok) {
      throw new FoodServiceError('Failed to connect to the food database.');
    }

    const data = await response.json();

    if (data.status === 0) {
      throw new FoodServiceError('Product Not Found. Please try scanning another item.');
    }

    const product = data.product;

    return {
      name: product.product_name || 'Unknown Product',
      brand: product.brands || 'Unknown Brand',
      ingredients: product.ingredients_text || 'Ingredients list not available for this product.',
      imageUrl: product.image_url || 'https://picsum.photos/seed/food/400/400',
      barcode: barcode
    };
  } catch (error) {
    if (error instanceof FoodServiceError) {
      throw error;
    }
    console.error('Error fetching product:', error);
    throw new FoodServiceError('An unexpected error occurred while fetching product data.');
  }
}
