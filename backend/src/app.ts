import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { errorMiddleware } from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import festivalRoutes from './routes/festival.routes.js';
import zonePlanRoutes from './routes/zonePlan.routes.js';
import zoneTarifaireRoutes from './routes/zoneTarifaire.routes.js';

const CORS_ORIGIN = process.env['CORS_ORIGIN'] ?? 'http://localhost:4200';

export const app = express();

app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/v1/health', (_req, res) => {
  res.json({
    status: 'ok',
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/festivals', festivalRoutes);
app.use('/api/v1/zones-tarifaires', zoneTarifaireRoutes);
app.use('/api/v1/zones-plan', zonePlanRoutes);

app.use(errorMiddleware);