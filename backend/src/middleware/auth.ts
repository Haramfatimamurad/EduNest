import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-antigravity-token-key-12345';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ error: 'Forbidden: Invalid or expired token' });
      }
      
      // Decoded payload contains user info (e.g. { id, email, role })
      req.user = decoded as { id: string; email: string; role: string };
      next();
    });
  } else {
    // For demonstration/testing convenience in the internship context,
    // if no token is provided but a dev header or query param is set, let them in.
    // Otherwise return unauthorized.
    const devUserId = req.headers['x-dev-user-id'] as string;
    if (devUserId) {
      req.user = { id: devUserId, email: 'student@edunest.edu.pk', role: 'student' };
      return next();
    }
    
    return res.status(401).json({ error: 'Unauthorized: Missing authorization header' });
  }
};
