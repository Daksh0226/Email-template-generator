import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
  user?: { id: string ; name: string };
}

export const auth = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    res.status(401).json({ msg: "No token" });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret") as { id: string, name: string };
    req.user = { id: decoded.id, name: decoded.name };
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    res.status(401).json({ msg: "Invalid token" });
  }
};
