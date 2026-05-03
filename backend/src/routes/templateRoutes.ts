// src/routes/templateRoutes.ts
import express from 'express';
import { TemplateController } from '../controllers/TemplateController';
import { auth } from '../middleware/auth';

const router = express.Router();

router.post('/:projectId', auth, TemplateController.create);
router.get('/:projectId', auth, TemplateController.getAll);
router.delete('/:projectId/:id', auth, TemplateController.delete);

export default router;
