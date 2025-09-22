const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    minlength: [2, 'Customer name must be at least 2 characters long'],
    maxlength: [100, 'Customer name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
  },
  company: {
    type: String,
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Owner ID is required']
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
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

// Indexes
customerSchema.index({ ownerId: 1 });
customerSchema.index({ email: 1 });
customerSchema.index({ name: 'text', email: 'text', company: 'text' });

// Virtuals
customerSchema.virtual('leadsCount', {
  ref: 'Lead',
  localField: '_id',
  foreignField: 'customerId',
  count: true
});

customerSchema.virtual('totalLeadsValue', {
  ref: 'Lead',
  localField: '_id',
  foreignField: 'customerId',
  options: { match: { status: { $ne: 'Lost' } } }
});

// Pre-save
customerSchema.pre('save', function(next) {
  this.email = this.email.toLowerCase();
  next();
});

// Static: search customers
customerSchema.statics.searchCustomers = function(query, ownerId, page = 1, limit = 10) {
  const searchQuery = {
    ownerId,
    isActive: true,
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
      { company: { $regex: query, $options: 'i' } }
    ]
  };

  return this.find(searchQuery)
    .populate('ownerId', 'name email')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip((page - 1) * limit);
};

// Static: get customer stats (fixed)
customerSchema.statics.getCustomerStats = function(ownerId) {
  return this.aggregate([
    { 
      $match: { 
        ownerId: new mongoose.Types.ObjectId(ownerId),  // ✅ use `new` here
        isActive: true 
      } 
    },
    {
      $group: {
        _id: null,
        totalCustomers: { $sum: 1 },
        recentCustomers: {
          $sum: {
            $cond: [
              { $gte: ['$createdAt', new Date(Date.now() - 30*24*60*60*1000)] },
              1,
              0
            ]
          }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Customer', customerSchema);

