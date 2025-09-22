const mongoose = require('mongoose');
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');

/**
 * Get leads for a specific customer belonging to the authenticated user.
 * Supports pagination, status filtering, and sorting.
 */
const getLeadsByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params; // customerId from route params
    const { page = 1, limit = 10, status = 'All', sort = '-createdAt' } = req.query;
    const ownerId = req.user._id;

    // Verify customer belongs to user
    const customer = await Customer.findOne({ _id: customerId, ownerId, isActive: true });
    if (!customer) {
      return res.status(404).json({ status: 'error', message: 'Customer not found' });
    }

    // Build query
    let query = { customerId, isActive: true };
    if (status && status !== 'All') {
      query.status = status;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get leads
    const leads = await Lead.find(query)
      .populate('customerId', 'name email company')
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    const total = await Lead.countDocuments(query);

    // Lead statistics
    const stats = await Lead.aggregate([
      { $match: { customerId: customer._id, isActive: true } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$value' }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        leads,
        customer: {
          id: customer._id,
          name: customer.name,
          email: customer.email,
          company: customer.company
        },
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNext: skip + parseInt(limit) < total,
          hasPrev: parseInt(page) > 1
        },
        stats
      }
    });
  } catch (error) {
    console.error('Get leads by customer error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch leads',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get all leads for the authenticated user.
 * Joins customer info and supports pagination, status filtering, and sorting.
 */
const getAllLeads = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'All', sort = '-createdAt' } = req.query;
    const ownerId = req.user._id;

    let query = { isActive: true };
    if (status && status !== 'All') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Aggregate leads with customer info
    const leads = await Lead.aggregate([
      {
        $lookup: {
          from: 'customers',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer'
        }
      },
      { $unwind: '$customer' },
      { $match: { 'customer.ownerId': ownerId, 'customer.isActive': true, ...query } },
      { $sort: { [sort.replace('-', '')]: sort.startsWith('-') ? -1 : 1 } },
      { $skip: skip },
      { $limit: parseInt(limit) }
    ]);

    // Total count
    const totalResult = await Lead.aggregate([
      {
        $lookup: {
          from: 'customers',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customer'
        }
      },
      { $unwind: '$customer' },
      { $match: { 'customer.ownerId': ownerId, 'customer.isActive': true, ...query } },
      { $count: 'total' }
    ]);
    const total = totalResult[0]?.total || 0;

    // Lead statistics
    const stats = await Lead.getLeadStats(ownerId);

    res.status(200).json({
      status: 'success',
      data: {
        leads,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNext: skip + parseInt(limit) < total,
          hasPrev: parseInt(page) > 1
        },
        stats
      }
    });
  } catch (error) {
    console.error('Get all leads error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch leads',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get a single lead by id for the authenticated user.
 * Ensures the lead's customer belongs to the user.
 */
const getLead = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const lead = await Lead.aggregate([
      { $match: { _id: mongoose.Types.ObjectId(id), isActive: true } },
      { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customer' } },
      { $unwind: '$customer' },
      { $match: { 'customer.ownerId': ownerId, 'customer.isActive': true } }
    ]);

    if (!lead.length) return res.status(404).json({ status: 'error', message: 'Lead not found' });

    res.status(200).json({ status: 'success', data: { lead: lead[0] } });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch lead',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Create a new lead for a given customer.
 * Requires a valid `customerId` owned by the authenticated user.
 */
const createLead = async (req, res) => {
  try {
    const customerIdFromBody = req.body.customerId;
    const customerIdFromParams = req.params.customerId;
    const customerId = customerIdFromBody || customerIdFromParams;
    const ownerId = req.user._id;

    // Verify customer exists and belongs to user
    const customer = await Customer.findOne({ _id: customerId, ownerId, isActive: true });
    if (!customer) return res.status(404).json({ status: 'error', message: 'Customer not found' });

    const lead = new Lead({ ...req.body, customerId });
    await lead.save();
    await lead.populate('customerId', 'name email company');

    res.status(201).json({ status: 'success', message: 'Lead created successfully', data: { lead } });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create lead',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Update an existing lead by id.
 * Only allowed if the lead's customer is owned by the authenticated user.
 */
const updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const lead = await Lead.findOne({ _id: id, isActive: true }).populate('customerId', 'ownerId');
    if (!lead || lead.customerId.ownerId.toString() !== ownerId.toString()) {
      return res.status(404).json({ status: 'error', message: 'Lead not found' });
    }

    const updatedLead = await Lead.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
      .populate('customerId', 'name email company');

    res.status(200).json({ status: 'success', message: 'Lead updated successfully', data: { lead: updatedLead } });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update lead', error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error' });
  }
};

/**
 * Soft delete a lead by id by marking it inactive.
 * Only allowed if the lead's customer is owned by the authenticated user.
 */
const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user._id;

    const lead = await Lead.findOne({ _id: id, isActive: true }).populate('customerId', 'ownerId');
    if (!lead || lead.customerId.ownerId.toString() !== ownerId.toString()) {
      return res.status(404).json({ status: 'error', message: 'Lead not found' });
    }

    await Lead.findByIdAndUpdate(id, { isActive: false });
    res.status(200).json({ status: 'success', message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to delete lead', error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error' });
  }
};

/**
 * Get aggregate lead statistics for the authenticated user.
 * Returns counts and totals grouped by status.
 */
const getLeadStats = async (req, res) => {
  try {
    const ownerId = req.user._id;
    const stats = await Lead.getLeadStats(ownerId);
    const statusStats = await Lead.getLeadsByStatus(ownerId);

    res.status(200).json({ status: 'success', data: { stats, statusDistribution: statusStats } });
  } catch (error) {
    console.error('Get lead stats error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to fetch lead statistics', error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error' });
  }
};

module.exports = {
  getLeadsByCustomer,
  getAllLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats
};
