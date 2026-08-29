import express from 'express';
import cors from 'cors';
import { redisClient } from './config/redis.js';
import mediaRoutes from './routes/mediaRoutes.js';
import { notFoundHandler, globalErrorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', mediaRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', redis: redisClient.isReady ? 'connected' : 'disconnected' });
});

// Error handling middleware
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;