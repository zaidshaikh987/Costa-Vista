import { Router } from 'express';
import { dbFallback } from '../db';
import { getDashboardStats } from '../../src/data';

const router = Router();

router.get('/stats', (req, res) => {
  const stats = getDashboardStats(dbFallback.leads, dbFallback.followUps);
  res.json({
    success: true,
    data: stats,
  });
});

export default router;
