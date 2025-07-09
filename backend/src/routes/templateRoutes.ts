// src/routes/templateRoutes.ts
import express from 'express';
import { TemplateController } from '../controllers/TemplateController';
import { auth } from '../middleware/auth';

const router = express.Router();

router.post('/projects/:projectId/templates', auth, TemplateController.create);
router.get('/projects/:projectId/templates', auth, TemplateController.getAll);
router.delete('/projects/:projectId/templates/:id', auth, TemplateController.delete);

export default router;
