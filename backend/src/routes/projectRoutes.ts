import express from 'express';
import { ProjectController } from '../controllers/ProjectController';
import { auth } from '../middleware/auth';

const router = express.Router();

router.post('/', auth, ProjectController.create);
router.get('/', auth, ProjectController.getAll);
router.delete('/:id', auth, ProjectController.delete);

export default router;