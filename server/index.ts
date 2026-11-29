import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import leadRoutes from './routes/leads.routes';
import customerRoutes from './routes/customers.routes';
import followUpRoutes from './routes/followups.routes';
import activityRoutes from './routes/activities.routes';
import dashboardRoutes from './routes/dashboard.routes';
import { errorHandler } from './middleware/errorHandler';
import { isPrismaAvailable } from './db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-User-Role', 'X-User-Id'],
}));
app.use(express.json());

// Request logging in development
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Costa Vista Enterprise Finance DSA CRM API',
    version: '1.0.0 (Phase 1)',
    databaseEngine: isPrismaAvailable ? 'PostgreSQL via Prisma' : 'Local In-Memory Demonstration Database',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/follow-ups', followUpRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Centralized error handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Costa Vista Finance DSA CRM Backend Server Running`);
    console.log(`📍 Port: http://localhost:${PORT}`);
    console.log(`💾 Database: ${isPrismaAvailable ? 'PostgreSQL' : 'Local Memory Store (Demo Mode)'}`);
    console.log(`=======================================================`);
  });
}

export default app;
