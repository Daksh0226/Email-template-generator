import express from 'express';
import cors from 'cors';
import authRoutes from './src/routes/authRoutes';
import projectRoutes from './src/routes/projectRoutes';
import templateRoutes from './src/routes/templateRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects', templateRoutes);

export default app;