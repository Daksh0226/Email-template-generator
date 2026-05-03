import express from 'express';
import { AuthController} from '../controllers/AuthController';
import { auth } from '../middleware/auth';

const router = express.Router();

router.post('/register', AuthController.register); 
router.post('/login', AuthController.login);
router.get('/me', auth, AuthController.getCurrentUser);       

export default router;
