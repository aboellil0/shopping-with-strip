import { Request, Response } from 'express';
import { stripeService } from '../services/stripeService';
import { stripeConfig } from '../config/stripe';

export class PaymentController {
  /**
   * Get Stripe publishable key
   */
  async getPublishableKey(req: Request, res: Response): Promise<void> {
    try {
      res.json({ publishableKey: stripeConfig.publishableKey });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get publishable key' });
    }
  }

  /**
   * Create checkout session
   */
  async createCheckoutSession(req: Request, res: Response): Promise<void> {
    try {
      const { items, customerEmail } = req.body;
      const appUrl = process.env.APP_URL || 'http://localhost:3000';

      const session = await stripeService.createCheckoutSession(
        items,
        `${appUrl}/checkout.html?success=true&session_id={CHECKOUT_SESSION_ID}`,
        `${appUrl}/checkout.html?canceled=true`,
        customerEmail
      );

      res.json(session);
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Create subscription checkout session
   */
  async createSubscriptionCheckout(req: Request, res: Response): Promise<void> {
    try {
      const { priceId, customerEmail } = req.body;
      const appUrl = process.env.APP_URL || 'http://localhost:3000';

      const session = await stripeService.createSubscriptionCheckout(
        priceId,
        `${appUrl}/subscription.html?success=true&session_id={CHECKOUT_SESSION_ID}`,
        `${appUrl}/subscription.html?canceled=true`,
        customerEmail
      );

      res.json(session);
    } catch (error: any) {
      console.error('Error creating subscription checkout:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get checkout session
   */
  async getCheckoutSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const session = await stripeService.getCheckoutSession(sessionId);
      res.json(session);
    } catch (error: any) {
      console.error('Error getting checkout session:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Create payment intent
   */
  async createPaymentIntent(req: Request, res: Response): Promise<void> {
    try {
      const { amount, currency } = req.body;
      const paymentIntent = await stripeService.createPaymentIntent(amount, currency);
      res.json(paymentIntent);
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get payment intent
   */
  async getPaymentIntent(req: Request, res: Response): Promise<void> {
    try {
      const { paymentIntentId } = req.params;
      const paymentIntent = await stripeService.getPaymentIntent(paymentIntentId);
      res.json(paymentIntent);
    } catch (error: any) {
      console.error('Error getting payment intent:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Update payment intent
   */
  async updatePaymentIntent(req: Request, res: Response): Promise<void> {
    try {
      const { paymentIntentId } = req.params;
      const { amount, metadata } = req.body;
      const paymentIntent = await stripeService.updatePaymentIntent(paymentIntentId, amount, metadata);
      res.json(paymentIntent);
    } catch (error: any) {
      console.error('Error updating payment intent:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Cancel payment intent
   */
  async cancelPaymentIntent(req: Request, res: Response): Promise<void> {
    try {
      const { paymentIntentId } = req.params;
      const paymentIntent = await stripeService.cancelPaymentIntent(paymentIntentId);
      res.json(paymentIntent);
    } catch (error: any) {
      console.error('Error canceling payment intent:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Create customer
   */
  async createCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { email, name } = req.body;
      const customer = await stripeService.createCustomer(email, name);
      res.json(customer);
    } catch (error: any) {
      console.error('Error creating customer:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get customer
   */
  async getCustomer(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const customer = await stripeService.getCustomer(customerId);
      res.json(customer);
    } catch (error: any) {
      console.error('Error getting customer:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List customers
   */
  async listCustomers(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const customers = await stripeService.listCustomers(limit);
      res.json(customers);
    } catch (error: any) {
      console.error('Error listing customers:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Create subscription
   */
  async createSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { customerId, priceId } = req.body;
      const subscription = await stripeService.createSubscription(customerId, priceId);
      res.json(subscription);
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get subscription
   */
  async getSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { subscriptionId } = req.params;
      const subscription = await stripeService.getSubscription(subscriptionId);
      res.json(subscription);
    } catch (error: any) {
      console.error('Error getting subscription:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List customer subscriptions
   */
  async listCustomerSubscriptions(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const subscriptions = await stripeService.listCustomerSubscriptions(customerId);
      res.json(subscriptions);
    } catch (error: any) {
      console.error('Error listing subscriptions:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { subscriptionId } = req.params;
      const { cancelImmediately } = req.body;
      const subscription = await stripeService.cancelSubscription(subscriptionId, cancelImmediately);
      res.json(subscription);
    } catch (error: any) {
      console.error('Error canceling subscription:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Resume subscription
   */
  async resumeSubscription(req: Request, res: Response): Promise<void> {
    try {
      const { subscriptionId } = req.params;
      const subscription = await stripeService.resumeSubscription(subscriptionId);
      res.json(subscription);
    } catch (error: any) {
      console.error('Error resuming subscription:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Create refund
   */
  async createRefund(req: Request, res: Response): Promise<void> {
    try {
      const { paymentIntentId, amount } = req.body;
      const refund = await stripeService.createRefund(paymentIntentId, amount);
      res.json(refund);
    } catch (error: any) {
      console.error('Error creating refund:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get refund
   */
  async getRefund(req: Request, res: Response): Promise<void> {
    try {
      const { refundId } = req.params;
      const refund = await stripeService.getRefund(refundId);
      res.json(refund);
    } catch (error: any) {
      console.error('Error getting refund:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List refunds
   */
  async listRefunds(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const refunds = await stripeService.listRefunds(limit);
      res.json(refunds);
    } catch (error: any) {
      console.error('Error listing refunds:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List payment methods
   */
  async listPaymentMethods(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const paymentMethods = await stripeService.listPaymentMethods(customerId);
      res.json(paymentMethods);
    } catch (error: any) {
      console.error('Error listing payment methods:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List invoices
   */
  async listInvoices(req: Request, res: Response): Promise<void> {
    try {
      const { customerId } = req.params;
      const invoices = await stripeService.listInvoices(customerId);
      res.json(invoices);
    } catch (error: any) {
      console.error('Error listing invoices:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get balance
   */
  async getBalance(req: Request, res: Response): Promise<void> {
    try {
      const balance = await stripeService.getBalance();
      res.json(balance);
    } catch (error: any) {
      console.error('Error getting balance:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * List charges
   */
  async listCharges(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const charges = await stripeService.listCharges(limit);
      res.json(charges);
    } catch (error: any) {
      console.error('Error listing charges:', error);
      res.status(500).json({ error: error.message });
    }
  }
}

export const paymentController = new PaymentController();
