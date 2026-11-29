import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../../src/types';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
}

export const requireAuth = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  // Check authorization header or session demo token
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    // For demonstration ease, accept X-User-Role / X-User-Id fallback headers
    const demoRole = req.headers['x-user-role'] as UserRole;
    const demoId = req.headers['x-user-id'] as string;

    if (demoRole && demoId) {
      req.user = {
        id: demoId,
        email: 'demo@costavista.in',
        name: 'Demo User',
        role: demoRole,
      };
      return next();
    }

    return res.status(401).json({
      success: false,
      error: { message: 'Authentication token or session header required.' },
    });
  }

  // Token parse mock/JWT pattern
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (token) {
    // In production, verify with jwt.verify(token, process.env.JWT_SECRET)
    req.user = {
      id: 'USR-0001',
      email: 'rajesh@costavista.in',
      name: 'Rajesh Kumar',
      role: 'Super Admin',
    };
    return next();
  }

  res.status(401).json({
    success: false,
    error: { message: 'Invalid or expired session token.' },
  });
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          message: `Access denied. Requires one of roles: ${allowedRoles.join(', ')}. Your role is: ${req.user.role}`,
        },
      });
    }

    next();
  };
};
