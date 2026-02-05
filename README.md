# Stripe Shopping Service - Learning Platform

A comprehensive Node.js Express TypeScript application demonstrating Stripe payment integration with all major features. Perfect for learning how to implement Stripe in your applications.

## 🚀 Features

This project demonstrates the following Stripe functionalities:

### Payment Processing
- ✅ **Checkout Sessions** - Pre-built hosted payment pages
- ✅ **Payment Intents** - Custom payment flows with full control
- ✅ **Payment Methods** - Save and manage customer payment methods

### Product Management
- ✅ **Products** - Create and manage Stripe products
- ✅ **Prices** - One-time and recurring pricing models
- ✅ **Product Catalog** - List and retrieve products

### Subscription Management
- ✅ **Create Subscriptions** - Set up recurring billing
- ✅ **Manage Subscriptions** - Cancel, resume, and update subscriptions
- ✅ **Subscription Lifecycle** - Handle subscription states
- ✅ **Invoices** - View and manage customer invoices

### Customer Management
- ✅ **Create Customers** - Store customer information
- ✅ **Customer Portal** - Manage customer data
- ✅ **Payment Methods** - Handle stored payment methods

### Refunds & Balance
- ✅ **Full Refunds** - Refund entire payments
- ✅ **Partial Refunds** - Refund specific amounts
- ✅ **Account Balance** - View Stripe account balance
- ✅ **Charges** - List and view payment charges

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Stripe account (get your API keys from https://dashboard.stripe.com/apikeys)

## 🛠️ Installation

1. **Clone or download this project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your Stripe API keys:
   ```env
   # Get these from https://dashboard.stripe.com/apikeys
   STRIPE_SECRET_KEY=sk_test_your_secret_key_here
   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
   
   # Optional: For webhook testing
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
   ```

4. **Build the TypeScript code**
   ```bash
   npm run build
   ```

## 🎯 Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

The server will start on http://localhost:3000

## 📱 Available Pages

Once running, visit these pages:

- **Home**: http://localhost:3000 - Overview and feature list
- **Products**: http://localhost:3000/products.html - Create and manage products
- **Checkout**: http://localhost:3000/checkout.html - Payment processing
- **Subscriptions**: http://localhost:3000/subscription.html - Recurring billing
- **Refunds**: http://localhost:3000/refund.html - Process refunds

## 🔧 Project Structure

```
shopping/
├── src/
│   ├── config/
│   │   └── stripe.ts           # Stripe configuration
│   ├── controllers/
│   │   ├── paymentController.ts    # Payment operations
│   │   └── productController.ts    # Product operations
│   ├── routes/
│   │   ├── paymentRoutes.ts        # Payment API routes
│   │   └── productRoutes.ts        # Product API routes
│   ├── services/
│   │   └── stripeService.ts        # Stripe service layer
│   ├── types/
│   │   └── index.ts                # TypeScript types
│   └── index.ts                    # Main Express server
├── public/
│   ├── css/
│   │   └── style.css               # Styling
│   ├── js/
│   │   ├── main.js                 # Common utilities
│   │   ├── products.js             # Products page logic
│   │   ├── checkout.js             # Checkout page logic
│   │   ├── subscription.js         # Subscription page logic
│   │   └── refund.js               # Refund page logic
│   ├── index.html                  # Home page
│   ├── products.html               # Products page
│   ├── checkout.html               # Checkout page
│   ├── subscription.html           # Subscription page
│   └── refund.html                 # Refund page
├── .env                            # Environment variables (create from .env.example)
├── .env.example                    # Environment template
├── package.json                    # Dependencies
├── tsconfig.json                   # TypeScript config
└── README.md                       # This file
```

## 📚 API Endpoints

### Payment Endpoints
- `GET /api/payment/config` - Get Stripe publishable key
- `POST /api/payment/checkout-session` - Create checkout session
- `POST /api/payment/subscription-checkout` - Create subscription checkout
- `POST /api/payment/payment-intent` - Create payment intent
- `POST /api/payment/customers` - Create customer
- `GET /api/payment/customers` - List customers
- `POST /api/payment/subscriptions` - Create subscription
- `POST /api/payment/subscriptions/:id/cancel` - Cancel subscription
- `POST /api/payment/refunds` - Create refund
- `GET /api/payment/refunds` - List refunds
- `GET /api/payment/balance` - Get account balance
- `GET /api/payment/charges` - List charges

### Product Endpoints
- `POST /api/product/products` - Create product
- `GET /api/product/products` - List products
- `GET /api/product/products/:id` - Get product details
- `POST /api/product/prices` - Create price
- `GET /api/product/prices` - List prices

## 🎓 Learning Guide

### 1. Start with Products
Visit the Products page to create some test products with prices. You'll need these price IDs for checkout.

### 2. Try Checkout
Use the Checkout page to process test payments. Try both:
- **Stripe Checkout** (hosted page)
- **Payment Intent** (custom flow)

Use Stripe test card: `4242 4242 4242 4242` with any future date and CVC.

### 3. Experiment with Subscriptions
Create recurring prices in the Products page, then set up subscriptions on the Subscription page.

### 4. Process Refunds
After making test payments, try processing refunds (both full and partial).

### 5. Explore the Code
Review the source code to understand how each feature is implemented:
- Backend: `src/services/stripeService.ts` - All Stripe operations
- Controllers: `src/controllers/` - Request handlers
- Frontend: `public/js/` - Client-side interaction

## 🧪 Testing

### Test Cards
Use these test cards from Stripe:

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires Authentication**: `4000 0025 0000 3155`

Use any future expiration date and any 3-digit CVC.

More test cards: https://stripe.com/docs/testing

## 🔒 Security Notes

⚠️ **Important Security Considerations:**

1. **Never expose your Secret Key** - Keep it in `.env` file and never commit it
2. **Use environment variables** - Don't hardcode API keys
3. **Implement webhooks** - For production, use webhooks to handle events
4. **Validate on server** - Always validate payments server-side
5. **Use HTTPS** - Always use HTTPS in production
6. **Add authentication** - Implement user authentication for real applications

## 🌐 Production Deployment

Before deploying to production:

1. Replace test API keys with live keys
2. Implement webhook handlers for events
3. Add user authentication
4. Enable HTTPS
5. Add proper error logging
6. Implement rate limiting
7. Add CORS configuration for your domain

## 📖 Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)

## 🤝 Contributing

This is a learning project. Feel free to:
- Fork the repository
- Add new features
- Improve documentation
- Share your improvements

## 📝 License

This project is open source and available under the ISC License.

## 💡 Tips

1. **Check Browser Console** - All API responses are logged to the console
2. **Network Tab** - Use browser DevTools to see API requests/responses
3. **Stripe Dashboard** - View all test data at https://dashboard.stripe.com/test
4. **API Logs** - Check Stripe Dashboard > Developers > Logs for API calls
5. **Test Mode** - Always use test mode (test API keys) for development

## ⚠️ Troubleshooting

### Server won't start
- Check if port 3000 is available
- Verify `.env` file exists with valid keys
- Run `npm install` to ensure dependencies are installed

### Stripe errors
- Verify API keys are correct (start with `sk_test_` and `pk_test_`)
- Check Stripe Dashboard for error details
- Ensure you're using test mode keys

### TypeScript errors
- Run `npm run build` to compile TypeScript
- Check `tsconfig.json` configuration

## 🎉 Happy Learning!

Explore all the features, read the code, and experiment with Stripe's powerful payment APIs. Check the browser console and Stripe Dashboard to see what's happening behind the scenes.
