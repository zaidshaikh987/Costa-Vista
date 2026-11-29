import { Router } from 'express';
import { dbFallback } from '../db';
import type { FollowUp } from '../../src/types';

const router = Router();

router.get('/', (req, res) => {
  const { status, assignedTo } = req.query;
  let results = [...dbFallback.followUps];

  if (status && status !== 'all') {
    results = results.filter(f => f.status === status);
  }
  if (assignedTo && assignedTo !== 'all') {
    results = results.filter(f => f.assignedTo === assignedTo);
  }

  res.json({ success: true, count: results.length, data: results });
});

router.post('/', (req, res) => {
  const data = req.body;
  if (!data.leadId || !data.scheduledAt) {
    return res.status(400).json({ success: false, error: { message: 'Lead ID and scheduled time required' } });
  }

  const count = dbFallback.followUps.length + 1;
  const newFu: FollowUp = {
    ...data,
    id: `FU-${String(count).padStart(4, '0')}`,
    createdAt: new Date().toISOString(),
  };

  dbFallback.followUps.unshift(newFu);
  dbFallback.addActivity(
    'Follow-up Scheduled',
    `Scheduled ${newFu.type} with ${newFu.customerName} for ${new Date(newFu.scheduledAt).toLocaleDateString()}.`,
    'FollowUp',
    newFu.leadId
  );

  res.status(201).json({ success: true, data: newFu });
});

router.patch('/:id/complete', (req, res) => {
  const { outcome } = req.body;
  const fu = dbFallback.followUps.find(f => f.id === req.params.id);

  if (!fu) {
    return res.status(404).json({ success: false, error: { message: 'Follow-up not found' } });
  }

  fu.status = 'Completed';
  fu.outcome = outcome || 'Completed';
  fu.completedAt = new Date().toISOString();

  dbFallback.addActivity(
    'Follow-up Completed',
    `Follow-up for ${fu.customerName} completed: ${fu.outcome}`,
    'FollowUp',
    fu.leadId
  );

  res.json({ success: true, data: fu });
});

export default router;
