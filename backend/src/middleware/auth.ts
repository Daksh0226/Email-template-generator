import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Add this block at the top of the file
declare module 'express-serve-static-core' {
  interface Request {
    user?: { id: string };
  }
}

export function auth(req: Request, res: Response, next: NextFunction): void {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  
  if (!token) {
    res.status(401).json({ msg: "No token" });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret") as { id: string };
    req.user = { id: decoded.id };
    next();
  } catch {
    res.status(401).json({ msg: "Invalid token" });
  }
}
