import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import apiRoutes from './routes/api.routes.js';
import { errorHandler } from './middleware/error.js';

const app = express();

// Only the SalonEase frontend may call this API, with cookies.
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/', (_req, res) => {
  res.json({
    data: {
      service: 'SalonEase API',
      status: 'running',
      website: 'https://salonease-smoky.vercel.app',
      health: '/health',
      services: '/api/services',
    },
  });
});

app.get('/health', (_req, res) => {
  res.json({ data: { status: 'ok', service: 'salonease-server' } });
});

app.use('/api', apiRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found.' } });
});

app.use(errorHandler);

export default app;
