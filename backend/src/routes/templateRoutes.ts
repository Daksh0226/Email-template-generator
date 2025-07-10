// src/routes/templateRoutes.ts
import express from 'express';
import { TemplateController } from '../controllers/TemplateController';
import { auth } from '../middleware/auth';

const router = express.Router();

router.post('/:projectId/templates', auth, TemplateController.create);
router.get('/:projectId/templates', auth, TemplateController.getAll);
router.delete('/:projectId/templates/:id', auth, TemplateController.delete);

export default router;
