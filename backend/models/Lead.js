const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required']
  },
  title: {
    type: String,
    required: [true, 'Lead title is required'],
    trim: true,
    minlength: [3, 'Lead title must be at least 3 characters long'],
    maxlength: [100, 'Lead title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  status: {
    type: String,
    enum: {
      values: ['New', 'Contacted', 'Converted', 'Lost'],
      message: 'Status must be one of: New, Contacted, Converted, Lost'
    },
    default: 'New'
  },
  value: {
    type: Number,
    required: [true, 'Lead value is required'],
    min: [0, 'Lead value cannot be negative'],
    max: [10000000, 'Lead value cannot exceed 10,000,000']
  },
  source: {
    type: String,
    trim: true,
    maxlength: [50, 'Source cannot exceed 50 characters']
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  expectedCloseDate: {
    type: Date
  },
  actualCloseDate: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
leadSchema.index({ customerId: 1 });
leadSchema.index({ status: 1 });
leadSchema.index({ createdAt: -1 });
leadSchema.index({ value: -1 });

// Virtual for customer info
leadSchema.virtual('customer', {
  ref: 'Customer',
  localField: 'customerId',
  foreignField: '_id',
  justOne: true
});

// Pre-save middleware
leadSchema.pre('save', function(next) {
  if (this.isModified('status') && (this.status === 'Converted' || this.status === 'Lost')) {
    this.actualCloseDate = new Date();
  }
  next();
});

// Static method to get leads by customer
leadSchema.statics.getLeadsByCustomer = function(customerId, status, page = 1, limit = 10) {
  const query = { customerId, isActive: true };
  if (status && status !== 'All') {
    query.status = status;
  }

  return this.find(query)
    .populate('customerId', 'name email company')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);
};

// Static method to get lead statistics
leadSchema.statics.getLeadStats = function(ownerId) {
  return this.aggregate([
    {
      $lookup: {
        from: 'customers',
        localField: 'customerId',
        foreignField: '_id',
        as: 'customer'
      }
    },
    { $unwind: '$customer' },
    { 
      $match: { 
        'customer.ownerId': new mongoose.Types.ObjectId(ownerId), 
        isActive: true 
      } 
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$value' },
        avgValue: { $avg: '$value' }
      }
    }
  ]);
};

// Static method to get leads by status
leadSchema.statics.getLeadsByStatus = function(ownerId, status) {
  const match = {
    'customer.ownerId': new mongoose.Types.ObjectId(ownerId),
    isActive: true
  };
  if (status && status !== 'All') match.status = status;

  return this.aggregate([
    {
      $lookup: {
        from: 'customers',
        localField: 'customerId',
        foreignField: '_id',
        as: 'customer'
      }
    },
    { $unwind: '$customer' },
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$value' }
      }
    }
  ]);
};

module.exports = mongoose.model('Lead', leadSchema);

