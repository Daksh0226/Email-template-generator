import express from 'express';
import { ProjectController } from '../controllers/ProjectController';
import { auth } from '../middleware/auth';

const router = express.Router();

console.log('🔧 Project routes being registered...');

// Create a new project (userId, createdBy, updatedBy are set automatically)
router.post('/', auth, ProjectController.create);
console.log('✅ POST / registered');

// Get all projects belonging to the logged-in user
router.get('/', auth, ProjectController.getAll);
console.log('✅ GET / registered');

// Update a project only if it belongs to the logged-in user
router.put('/:id', auth, ProjectController.update);
console.log('✅ PUT /:id registered');

// Delete a project only if it belongs to the logged-in user
router.delete('/:id', auth, ProjectController.delete);
console.log('✅ DELETE /:id registered');

export default router;
