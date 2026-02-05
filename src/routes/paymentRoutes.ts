import { Router } from 'express';
import { paymentController } from '../controllers/paymentController';

const router = Router();

// Config routes
router.get('/config', paymentController.getPublishableKey.bind(paymentController));

// Checkout session routes
router.post('/checkout-session', paymentController.createCheckoutSession.bind(paymentController));
router.post('/subscription-checkout', paymentController.createSubscriptionCheckout.bind(paymentController));
router.get('/checkout-session/:sessionId', paymentController.getCheckoutSession.bind(paymentController));

// Payment intent routes
router.post('/payment-intent', paymentController.createPaymentIntent.bind(paymentController));
router.get('/payment-intent/:paymentIntentId', paymentController.getPaymentIntent.bind(paymentController));
router.put('/payment-intent/:paymentIntentId', paymentController.updatePaymentIntent.bind(paymentController));
router.post('/payment-intent/:paymentIntentId/cancel', paymentController.cancelPaymentIntent.bind(paymentController));

// Customer routes
router.post('/customers', paymentController.createCustomer.bind(paymentController));
router.get('/customers', paymentController.listCustomers.bind(paymentController));
router.get('/customers/:customerId', paymentController.getCustomer.bind(paymentController));
router.get('/customers/:customerId/payment-methods', paymentController.listPaymentMethods.bind(paymentController));
router.get('/customers/:customerId/invoices', paymentController.listInvoices.bind(paymentController));

// Subscription routes
router.post('/subscriptions', paymentController.createSubscription.bind(paymentController));
router.get('/subscriptions/:subscriptionId', paymentController.getSubscription.bind(paymentController));
router.get('/customers/:customerId/subscriptions', paymentController.listCustomerSubscriptions.bind(paymentController));
router.post('/subscriptions/:subscriptionId/cancel', paymentController.cancelSubscription.bind(paymentController));
router.post('/subscriptions/:subscriptionId/resume', paymentController.resumeSubscription.bind(paymentController));

// Refund routes
router.post('/refunds', paymentController.createRefund.bind(paymentController));
router.get('/refunds', paymentController.listRefunds.bind(paymentController));
router.get('/refunds/:refundId', paymentController.getRefund.bind(paymentController));

// Balance and charges routes
router.get('/balance', paymentController.getBalance.bind(paymentController));
router.get('/charges', paymentController.listCharges.bind(paymentController));

export default router;
