import { Request, Response } from 'express';
import { UserService } from '../services/UserService';

const userService = new UserService();

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const user = await userService.create(req.body); // uses create() from BaseService
      const { password: _, ...userData } = user.toObject(); // exclude password
      res.status(201).json(userData);
    } catch (err: any) {
      res.status(400).json({ message: err.message || 'Registration failed' });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const token = await userService.login(email, password); // uses login() method
      res.json({ token });
    } catch (err: any) {
      res.status(401).json({ message: err.message || 'Login failed' });
    }
  }
}
