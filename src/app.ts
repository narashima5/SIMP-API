import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import apiRoutes from './routes/index';
import { errorHandler } from './middleware/errorMiddleware';

// Load env vars
dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// API Base Route
app.use('/api', apiRoutes);

// Root Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Internship Tracking System API is healthy' });
});

// Catch-all route
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Resource not found' });
});

// Central Error Handler
app.use(errorHandler);

export default app;
