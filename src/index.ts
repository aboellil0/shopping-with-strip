import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import paymentRoutes from './routes/paymentRoutes';
import productRoutes from './routes/productRoutes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/payment', paymentRoutes);
app.use('/api/product', productRoutes);

// Health check route
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', message: 'Stripe Shopping Service is running' });
});

// Root route
app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Stripe Shopping Service - Learning Platform`);
  console.log(`\nAvailable pages:`);
  console.log(`  - Home: http://localhost:${PORT}`);
  console.log(`  - Products: http://localhost:${PORT}/products.html`);
  console.log(`  - Checkout: http://localhost:${PORT}/checkout.html`);
  console.log(`  - Subscriptions: http://localhost:${PORT}/subscription.html`);
  console.log(`  - Refunds: http://localhost:${PORT}/refund.html`);
});

export default app;
