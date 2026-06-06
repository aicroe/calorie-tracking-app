import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import config from './config/config.js';
import logger from './config/logger.js';
import healthRoutes from './routes/health-routes.js';
import authRoutes from './routes/auth-routes.js';
import foodEntryRoutes from './routes/food-entry-routes.js';
import mealRoutes from './routes/meal-routes.js';
import userRoutes from './routes/user-routes.js';
import userManagementRoutes from './routes/user-management-routes.js';
import errorHandler from './middlewares/error-handler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(logger);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/food-entries', foodEntryRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/user', userRoutes);
app.use('/api/users', userManagementRoutes);

app.use(errorHandler);

export default app;
