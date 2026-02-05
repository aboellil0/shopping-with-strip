import { stripe } from '../config/stripe';
import Stripe from 'stripe';
import { Product, CheckoutSession, PaymentIntent, Customer, Subscription, Refund } from '../types';

export class StripeService {
  // ==================== Products ====================
  
  /**
   * Create a Stripe product
   */
  async createProduct(name: string, description: string, price: number): Promise<Stripe.Product> {
    const product = await stripe.products.create({
      name,
      description,
      default_price_data: {
        currency: 'usd',
        unit_amount: price * 100, // Convert to cents
      },
    });
    return product;
  }

  /**
   * List all products
   */
  async listProducts(): Promise<Stripe.Product[]> {
    const products = await stripe.products.list({
      limit: 100,
      active: true,
    });
    return products.data;
  }

  /**
   * Get product with price information
   */
  async getProductWithPrice(productId: string): Promise<any> {
    const product = await stripe.products.retrieve(productId);
    
    if (product.default_price) {
      const price = await stripe.prices.retrieve(product.default_price as string);
      return { ...product, price };
    }
    
    return product;
  }

  // ==================== Checkout Sessions ====================
  
  /**
   * Create a checkout session for one-time payment
   */
  async createCheckoutSession(
    items: Array<{ priceId: string; quantity: number }>,
    successUrl: string,
    cancelUrl: string,
    customerEmail?: string
  ): Promise<CheckoutSession> {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map(item => ({
        price: item.priceId,
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: customerEmail,
      billing_address_collection: 'required',
      shipping_address_collection: {
        allowed_countries: ['US', 'CA', 'GB', 'EG'],
      },
    });

    return {
      sessionId: session.id,
      url: session.url || '',
    };
  }

  /**
   * Create a subscription checkout session
   */
  async createSubscriptionCheckout(
    priceId: string,
    successUrl: string,
    cancelUrl: string,
    customerEmail?: string
  ): Promise<CheckoutSession> {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: customerEmail,
    });

    return {
      sessionId: session.id,
      url: session.url || '',
    };
  }

  /**
   * Retrieve checkout session
   */
  async getCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return await stripe.checkout.sessions.retrieve(sessionId);
  }

  // ==================== Payment Intents ====================
  
  /**
   * Create a payment intent for custom payment flow
   */
  async createPaymentIntent(amount: number, currency: string = 'usd'): Promise<PaymentIntent> {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Convert to cents
      currency,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return {
      clientSecret: paymentIntent.client_secret || '',
      id: paymentIntent.id,
    };
  }

  /**
   * Retrieve payment intent
   */
  async getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    return await stripe.paymentIntents.retrieve(paymentIntentId);
  }

  /**
   * Update payment intent
   */
  async updatePaymentIntent(
    paymentIntentId: string,
    amount?: number,
    metadata?: Record<string, string>
  ): Promise<Stripe.PaymentIntent> {
    const updateData: Stripe.PaymentIntentUpdateParams = {};
    
    if (amount) {
      updateData.amount = amount * 100;
    }
    
    if (metadata) {
      updateData.metadata = metadata;
    }

    return await stripe.paymentIntents.update(paymentIntentId, updateData);
  }

  /**
   * Cancel payment intent
   */
  async cancelPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    return await stripe.paymentIntents.cancel(paymentIntentId);
  }

  // ==================== Customers ====================
  
  /**
   * Create a customer
   */
  async createCustomer(email: string, name?: string): Promise<Customer> {
    const customer = await stripe.customers.create({
      email,
      name,
    });

    return {
      id: customer.id,
      email: customer.email || '',
      name: customer.name || undefined,
    };
  }

  /**
   * Get customer
   */
  async getCustomer(customerId: string): Promise<Stripe.Customer> {
    return await stripe.customers.retrieve(customerId) as Stripe.Customer;
  }

  /**
   * List customers
   */
  async listCustomers(limit: number = 10): Promise<Stripe.Customer[]> {
    const customers = await stripe.customers.list({ limit });
    return customers.data;
  }

  /**
   * Update customer
   */
  async updateCustomer(customerId: string, data: { email?: string; name?: string }): Promise<Stripe.Customer> {
    return await stripe.customers.update(customerId, data);
  }

  /**
   * Delete customer
   */
  async deleteCustomer(customerId: string): Promise<Stripe.DeletedCustomer> {
    return await stripe.customers.del(customerId);
  }

  // ==================== Subscriptions ====================
  
  /**
   * Create a subscription
   */
  async createSubscription(customerId: string, priceId: string): Promise<Subscription> {
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    return {
      id: subscription.id,
      status: subscription.status,
      currentPeriodEnd: (subscription as any).current_period_end || 0,
      cancelAtPeriodEnd: (subscription as any).cancel_at_period_end || false,
    };
  }

  /**
   * Get subscription
   */
  async getSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    return await stripe.subscriptions.retrieve(subscriptionId);
  }

  /**
   * List customer subscriptions
   */
  async listCustomerSubscriptions(customerId: string): Promise<Stripe.Subscription[]> {
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
    });
    return subscriptions.data;
  }

  /**
   * Update subscription
   */
  async updateSubscription(subscriptionId: string, priceId: string): Promise<Stripe.Subscription> {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    
    return await stripe.subscriptions.update(subscriptionId, {
      items: [
        {
          id: subscription.items.data[0]?.id,
          price: priceId,
        },
      ],
    });
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string, cancelImmediately: boolean = false): Promise<Stripe.Subscription> {
    if (cancelImmediately) {
      return await stripe.subscriptions.cancel(subscriptionId);
    } else {
      return await stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
      });
    }
  }

  /**
   * Resume subscription
   */
  async resumeSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    return await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: false,
    });
  }

  // ==================== Refunds ====================
  
  /**
   * Create a refund
   */
  async createRefund(paymentIntentId: string, amount?: number): Promise<Refund> {
    const refundData: Stripe.RefundCreateParams = {
      payment_intent: paymentIntentId,
    };

    if (amount) {
      refundData.amount = amount * 100; // Convert to cents
    }

    const refund = await stripe.refunds.create(refundData);

    return {
      id: refund.id,
      amount: refund.amount / 100,
      status: refund.status || 'unknown',
    };
  }

  /**
   * Get refund
   */
  async getRefund(refundId: string): Promise<Stripe.Refund> {
    return await stripe.refunds.retrieve(refundId);
  }

  /**
   * List all refunds
   */
  async listRefunds(limit: number = 10): Promise<Stripe.Refund[]> {
    const refunds = await stripe.refunds.list({ limit });
    return refunds.data;
  }

  // ==================== Payment Methods ====================
  
  /**
   * List customer payment methods
   */
  async listPaymentMethods(customerId: string): Promise<Stripe.PaymentMethod[]> {
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card',
    });
    return paymentMethods.data;
  }

  /**
   * Attach payment method to customer
   */
  async attachPaymentMethod(paymentMethodId: string, customerId: string): Promise<Stripe.PaymentMethod> {
    return await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });
  }

  /**
   * Detach payment method
   */
  async detachPaymentMethod(paymentMethodId: string): Promise<Stripe.PaymentMethod> {
    return await stripe.paymentMethods.detach(paymentMethodId);
  }

  // ==================== Prices ====================
  
  /**
   * Create a price
   */
  async createPrice(productId: string, amount: number, currency: string = 'usd', recurring?: { interval: 'month' | 'year' }): Promise<Stripe.Price> {
    const priceData: Stripe.PriceCreateParams = {
      product: productId,
      unit_amount: amount * 100,
      currency,
    };

    if (recurring) {
      priceData.recurring = recurring;
    }

    return await stripe.prices.create(priceData);
  }

  /**
   * List prices
   */
  async listPrices(productId?: string): Promise<Stripe.Price[]> {
    const params: Stripe.PriceListParams = { limit: 100 };
    
    if (productId) {
      params.product = productId;
    }

    const prices = await stripe.prices.list(params);
    return prices.data;
  }

  // ==================== Invoices ====================
  
  /**
   * List customer invoices
   */
  async listInvoices(customerId: string): Promise<Stripe.Invoice[]> {
    const invoices = await stripe.invoices.list({
      customer: customerId,
    });
    return invoices.data;
  }

  /**
   * Get invoice
   */
  async getInvoice(invoiceId: string): Promise<Stripe.Invoice> {
    return await stripe.invoices.retrieve(invoiceId);
  }

  // ==================== Balance & Charges ====================
  
  /**
   * Get account balance
   */
  async getBalance(): Promise<Stripe.Balance> {
    return await stripe.balance.retrieve();
  }

  /**
   * List charges
   */
  async listCharges(limit: number = 10): Promise<Stripe.Charge[]> {
    const charges = await stripe.charges.list({ limit });
    return charges.data;
  }

  /**
   * Get charge
   */
  async getCharge(chargeId: string): Promise<Stripe.Charge> {
    return await stripe.charges.retrieve(chargeId);
  }
}

export const stripeService = new StripeService();
