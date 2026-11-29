import { Router } from 'express';
import { dbFallback } from '../db';
import type { Customer } from '../../src/types';

const router = Router();

router.get('/', (req, res) => {
  const { search } = req.query;
  let results = [...dbFallback.customers];

  if (search) {
    const q = (search as string).toLowerCase();
    results = results.filter(c =>
      c.fullName.toLowerCase().includes(q) ||
      c.mobile.includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: results.length, data: results });
});

router.get('/:id', (req, res) => {
  const customer = dbFallback.customers.find(c => c.id === req.params.id);
  if (!customer) {
    return res.status(404).json({ success: false, error: { message: 'Customer not found' } });
  }

  // Also include linked leads
  const linkedLeads = dbFallback.leads.filter(l => l.customerId === customer.id || l.mobile === customer.mobile);

  res.json({ success: true, data: { ...customer, leads: linkedLeads } });
});

router.post('/', (req, res) => {
  const data = req.body;
  if (!data.fullName || !data.mobile) {
    return res.status(400).json({ success: false, error: { message: 'Full name and mobile required' } });
  }

  const count = dbFallback.customers.length + 1;
  const newCust: Customer = {
    ...data,
    id: `CUST-${String(count).padStart(4, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  dbFallback.customers.unshift(newCust);
  dbFallback.addActivity('Customer Created', `Registered new master customer ${newCust.fullName}.`, 'Customer', undefined, newCust.id);

  res.status(201).json({ success: true, data: newCust });
});

router.patch('/:id', (req, res) => {
  const cust = dbFallback.customers.find(c => c.id === req.params.id);
  if (!cust) {
    return res.status(404).json({ success: false, error: { message: 'Customer not found' } });
  }

  Object.assign(cust, req.body, { updatedAt: new Date().toISOString() });
  dbFallback.addActivity('Customer Updated', `Updated profile details for ${cust.fullName}.`, 'Customer', undefined, cust.id);

  res.json({ success: true, data: cust });
});

export default router;
