import { Router } from 'express';
import { dbFallback } from '../db';
import type { Lead, LeadStage } from '../../src/types';

const router = Router();

// GET /api/leads - Filter & List Leads
router.get('/', (req, res) => {
  const { stage, loanType, priority, search } = req.query;

  let results = [...dbFallback.leads];

  if (stage && stage !== 'all') {
    results = results.filter(l => l.stage === stage);
  }
  if (loanType && loanType !== 'all') {
    results = results.filter(l => l.loanType === loanType);
  }
  if (priority && priority !== 'all') {
    results = results.filter(l => l.priority === priority);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    results = results.filter(l =>
      l.customerName.toLowerCase().includes(q) ||
      l.leadId.toLowerCase().includes(q) ||
      l.mobile.includes(q) ||
      l.city.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: results.length, data: results });
});

// GET /api/leads/check-duplicate?mobile=9811000001
router.get('/check-duplicate', (req, res) => {
  const mobile = req.query.mobile as string;
  if (!mobile) return res.json({ success: true, duplicate: false });

  const clean = mobile.replace(/\D/g, '').slice(-10);
  const matchCustomer = dbFallback.customers.find(c => c.mobile.replace(/\D/g, '').slice(-10) === clean);
  const matchLead = dbFallback.leads.find(l => l.mobile.replace(/\D/g, '').slice(-10) === clean);

  if (matchCustomer || matchLead) {
    return res.json({
      success: true,
      duplicate: true,
      customerName: matchCustomer?.fullName || matchLead?.customerName,
      leadId: matchLead?.leadId,
    });
  }

  res.json({ success: true, duplicate: false });
});

// GET /api/leads/:id - Single Lead Details
router.get('/:id', (req, res) => {
  const lead = dbFallback.leads.find(l => l.id === req.params.id || l.leadId === req.params.id);
  if (!lead) {
    return res.status(404).json({ success: false, error: { message: 'Lead not found' } });
  }
  res.json({ success: true, data: lead });
});

// POST /api/leads - Create Lead
router.post('/', (req, res) => {
  const leadData = req.body;
  if (!leadData.customerName || !leadData.mobile || !leadData.requiredAmount) {
    return res.status(400).json({ success: false, error: { message: 'Missing required lead fields' } });
  }

  const count = dbFallback.leads.length + 1;
  const newLead: Lead = {
    ...leadData,
    id: `LD-${String(count).padStart(4, '0')}`,
    leadId: `CV-2024-${String(count).padStart(4, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  dbFallback.leads.unshift(newLead);
  dbFallback.addActivity(
    'Lead Created',
    `Created new lead ${newLead.leadId} for ${newLead.customerName} (${newLead.loanType}).`,
    'Lead',
    newLead.id,
    newLead.customerId
  );

  res.status(201).json({ success: true, data: newLead });
});

// PATCH /api/leads/:id/stage - Update Workflow Stage (with mandatory reason validation)
router.patch('/:id/stage', (req, res) => {
  const { stage, reason } = req.body as { stage: LeadStage; reason?: string };
  const lead = dbFallback.leads.find(l => l.id === req.params.id);

  if (!lead) {
    return res.status(404).json({ success: false, error: { message: 'Lead not found' } });
  }

  if ((stage === 'Rejected' || stage === 'Lost') && !reason?.trim()) {
    return res.status(400).json({
      success: false,
      error: { message: `Mandatory reason is required when setting stage to ${stage}.` },
    });
  }

  const oldStage = lead.stage;
  lead.stage = stage;
  lead.updatedAt = new Date().toISOString();
  if (stage === 'Rejected') lead.rejectionReason = reason;
  if (stage === 'Lost') lead.lossReason = reason;

  dbFallback.addActivity(
    'Stage Changed',
    `Stage updated from "${oldStage}" to "${stage}".${reason ? ` Reason: ${reason}` : ''}`,
    'Lead',
    lead.id,
    lead.customerId
  );

  res.json({ success: true, data: lead });
});

// DELETE /api/leads/:id - Archive Lead
router.delete('/:id', (req, res) => {
  const index = dbFallback.leads.findIndex(l => l.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: { message: 'Lead not found' } });
  }

  const [removed] = dbFallback.leads.splice(index, 1);
  dbFallback.addActivity(
    'Lead Deleted',
    `Archived lead ${removed.leadId} for ${removed.customerName}.`,
    'Lead',
    removed.id
  );

  res.json({ success: true, message: 'Lead archived successfully' });
});

export default router;
