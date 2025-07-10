import express from 'express';
import { ProjectController } from '../controllers/ProjectController';
import { auth } from '../middleware/auth';

const router = express.Router();

// Create a new project (userId, createdBy, updatedBy are set automatically)
router.post('/', auth, ProjectController.create);

// Get all projects belonging to the logged-in user
router.get('/', auth, ProjectController.getAll);

// Delete a project only if it belongs to the logged-in user
router.delete('/:id', auth, ProjectController.delete);

export default router;
