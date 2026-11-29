import { Router } from 'express';
import { dbFallback } from '../db';

const router = Router();

router.get('/', (req, res) => {
  const { leadId, customerId, entityType, limit = 50 } = req.query;
  let results = [...dbFallback.activityLogs];

  if (leadId) {
    results = results.filter(a => a.leadId === leadId || a.leadDisplayId === leadId);
  }
  if (customerId) {
    results = results.filter(a => a.customerId === customerId);
  }
  if (entityType && entityType !== 'all') {
    results = results.filter(a => a.entityType === entityType);
  }

  res.json({
    success: true,
    count: results.length,
    data: results.slice(0, Number(limit)),
  });
});

export default router;
