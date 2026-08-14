import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware.js';

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized. User information is missing.' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden. You do not have the required permissions.' });
      return;
    }

    next();
  };
};
