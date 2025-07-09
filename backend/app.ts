import express from 'express';
import cors from 'cors';
import authRoutes from './src/routes/authRoutes';
import projectRoutes from './src/routes/projectRoutes';
import templateRoutes from './src/routes/templateRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/projects', projectRoutes);
app.use('/templates', templateRoutes);

export default app;