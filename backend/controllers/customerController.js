const Customer = require('../models/Customer');
const Lead = require('../models/Lead');

// Get all customers with pagination and search
const getCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', sort = '-createdAt' } = req.query;
    const ownerId = req.user._id;

    let query = { ownerId, isActive: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get customers with pagination
    const customers = await Customer.find(query)
      .populate('ownerId', 'name email')
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    // Get total count for pagination
    const total = await Customer.countDocuments(query);

    // Get additional stats
    const stats = await Customer.getCustomerStats(ownerId);

    res.status(200).json({
      status: 'success',
      data: {
        customers,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNext: skip + parseInt(limit) < total,
          hasPrev: parseInt(page) > 1
        },
        stats: stats[0] || { totalCustomers: 0, recentCustomers: 0 }
      }
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch customers',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get single customer by ID
const getCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const customer = await Customer.findOne({ _id: id, ownerId, isActive: true })
      .populate('ownerId', 'name email');

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Get customer's leads
    const leads = await Lead.find({ customerId: id, isActive: true })
      .sort({ createdAt: -1 })
      .lean();

    // Calculate lead statistics
    const leadStats = leads.reduce((acc, lead) => {
      acc.totalValue += lead.value;
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    }, { totalValue: 0, New: 0, Contacted: 0, Converted: 0, Lost: 0 });

    res.status(200).json({
      status: 'success',
      data: {
        customer,
        leads,
        leadStats
      }
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch customer',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Create new customer
const createCustomer = async (req, res) => {
  try {
    const customerData = {
      ...req.body,
      ownerId: req.user._id
    };

    const customer = new Customer(customerData);
    await customer.save();

    await customer.populate('ownerId', 'name email');

    res.status(201).json({
      status: 'success',
      message: 'Customer created successfully',
      data: { customer }
    });
  } catch (error) {
    console.error('Create customer error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Customer with this email already exists'
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to create customer',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update customer
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const customer = await Customer.findOneAndUpdate(
      { _id: id, ownerId, isActive: true },
      req.body,
      { new: true, runValidators: true }
    ).populate('ownerId', 'name email');

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Customer updated successfully',
      data: { customer }
    });
  } catch (error) {
    console.error('Update customer error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Customer with this email already exists'
      });
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to update customer',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete customer (soft delete)
const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const customer = await Customer.findOneAndUpdate(
      { _id: id, ownerId, isActive: true },
      { isActive: false },
      { new: true }
    );

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Also soft delete all associated leads
    await Lead.updateMany(
      { customerId: id },
      { isActive: false }
    );

    res.status(200).json({
      status: 'success',
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete customer',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get customer statistics
const getCustomerStats = async (req, res) => {
  try {
    const ownerId = req.user._id;

    const stats = await Customer.getCustomerStats(ownerId);
    const leadStats = await Lead.getLeadStats(ownerId);

    res.status(200).json({
      status: 'success',
      data: {
        customers: stats[0] || { totalCustomers: 0, recentCustomers: 0 },
        leads: leadStats
      }
    });
  } catch (error) {
    console.error('Get customer stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch customer statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerStats
};
