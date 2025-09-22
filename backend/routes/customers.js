const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { validate, customerSchemas, querySchemas } = require('../middleware/validation');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerStats
} = require('../controllers/customerController');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// GET /api/customers - Get all customers with pagination and search
router.get('/', 
  validate(querySchemas.pagination, 'query'),
  getCustomers
);

// GET /api/customers/stats - Get customer statistics
router.get('/stats', getCustomerStats);

// GET /api/customers/:id - Get single customer
router.get('/:id', getCustomer);

// POST /api/customers - Create new customer
router.post('/', 
  validate(customerSchemas.create),
  createCustomer
);

// PUT /api/customers/:id - Update customer
router.put('/:id', 
  validate(customerSchemas.update),
  updateCustomer
);

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', deleteCustomer);

module.exports = router;
