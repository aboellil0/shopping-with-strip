import { Request, Response } from 'express';
import { stripeService } from '../services/stripeService';

export class ProductController {
  /**
   * Create a new product
   */
  async createProduct(req: Request, res: Response): Promise<void> {
    try {
      const { name, description, price } = req.body;
      const product = await stripeService.createProduct(name, description, price);
      res.json(product);
    } catch (error: any) {
      console.error('Error creating product:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List all products
   */
  async listProducts(req: Request, res: Response): Promise<void> {
    try {
      const products = await stripeService.listProducts();
      res.json(products);
    } catch (error: any) {
      console.error('Error listing products:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get product with price
   */
  async getProductWithPrice(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.params;
      const product = await stripeService.getProductWithPrice(productId);
      res.json(product);
    } catch (error: any) {
      console.error('Error getting product:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Create a price for a product
   */
  async createPrice(req: Request, res: Response): Promise<void> {
    try {
      const { productId, amount, currency, recurring } = req.body;
      const price = await stripeService.createPrice(productId, amount, currency, recurring);
      res.json(price);
    } catch (error: any) {
      console.error('Error creating price:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List prices
   */
  async listPrices(req: Request, res: Response): Promise<void> {
    try {
      const { productId } = req.query;
      const prices = await stripeService.listPrices(productId as string);
      res.json(prices);
    } catch (error: any) {
      console.error('Error listing prices:', error);
      res.status(500).json({ error: error.message });
    }
  }
}

export const productController = new ProductController();
