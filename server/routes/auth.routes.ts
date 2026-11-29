import { Router } from 'express';
import { dbFallback } from '../db';
import { demoCredentials } from '../../src/store';

const router = Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: { message: 'Email and password required' } });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cred = demoCredentials[cleanEmail];

  if (!cred || cred.password !== password) {
    return res.status(401).json({ success: false, error: { message: 'Invalid email or password' } });
  }

  const user = dbFallback.users.find(u => u.id === cred.userId);

  // Generate session response
  return res.json({
    success: true,
    data: {
      user: user || {
        id: cred.userId,
        name: cred.name,
        email: cleanEmail,
        role: cred.role,
        isActive: true,
      },
      token: `cv_demo_token_${cred.userId}_${Date.now()}`,
    },
  });
});

router.get('/me', (req, res) => {
  // Return current mock user
  res.json({
    success: true,
    data: dbFallback.users[0],
  });
});

export default router;
