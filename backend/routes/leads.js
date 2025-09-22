const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { validate, leadSchemas, querySchemas } = require('../middleware/validation');
const {
  getLeadsByCustomer,
  getAllLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats
} = require('../controllers/leadController');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/leads - Get all leads for user
router.get('/', 
  validate(querySchemas.leadQuery, 'query'),
  getAllLeads
);

// GET /api/leads/stats - Get lead statistics
router.get('/stats', getLeadStats);

// GET /api/leads/:id - Get single lead
router.get('/:id', getLead);

// POST /api/leads - Create new lead (requires customerId in body)
router.post('/', 
  validate(leadSchemas.create),
  createLead
);

// PUT /api/leads/:id - Update lead
router.put('/:id', 
  validate(leadSchemas.update),
  updateLead
);

// DELETE /api/leads/:id - Delete lead
router.delete('/:id', deleteLead);

// Customer-specific lead routes
// GET /api/leads/customer/:customerId - Get leads for specific customer
router.get('/customer/:customerId', 
  validate(querySchemas.leadQuery, 'query'),
  getLeadsByCustomer
);

// POST /api/leads/customer/:customerId - Create lead for specific customer
router.post('/customer/:customerId', 
  validate(leadSchemas.create),
  createLead
);

module.exports = router;
