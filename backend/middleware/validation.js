const Joi = require('joi');

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { 
      abortEarly: false,
      stripUnknown: true 
    });

    if (error) {
      const errorMessages = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errorMessages
      });
    }

    req.body = value;
    next();
  };
};

// User validation schemas
const userSchemas = {
  register: Joi.object({
    name: Joi.string()
      .min(2)
      .max(50)
      .trim()
      .required()
      .messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 50 characters'
      }),
    email: Joi.string()
      .email()
      .lowercase()
      .trim()
      .required()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),
    password: Joi.string()
      .min(6)
      .max(128)
      .required()
      .messages({
        'string.empty': 'Password is required',
        'string.min': 'Password must be at least 6 characters long',
        'string.max': 'Password cannot exceed 128 characters'
      }),
    role: Joi.string()
      .valid('admin', 'user')
      .default('user')
  }),

  login: Joi.object({
    email: Joi.string()
      .email()
      .lowercase()
      .trim()
      .required()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),
    password: Joi.string()
      .required()
      .messages({
        'string.empty': 'Password is required'
      })
  }),

  updateProfile: Joi.object({
    name: Joi.string()
      .min(2)
      .max(50)
      .trim()
      .messages({
        'string.min': 'Name must be at least 2 characters long',
        'string.max': 'Name cannot exceed 50 characters'
      }),
    email: Joi.string()
      .email()
      .lowercase()
      .trim()
      .messages({
        'string.email': 'Please enter a valid email address'
      })
  })
};

// Customer validation schemas
const customerSchemas = {
  create: Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .trim()
      .required()
      .messages({
        'string.empty': 'Customer name is required',
        'string.min': 'Customer name must be at least 2 characters long',
        'string.max': 'Customer name cannot exceed 100 characters'
      }),
    email: Joi.string()
      .email()
      .lowercase()
      .trim()
      .required()
      .messages({
        'string.empty': 'Email is required',
        'string.email': 'Please enter a valid email address'
      }),
    phone: Joi.string()
      .pattern(/^[\+]?[1-9][\d]{0,15}$/)
      .trim()
      .allow('')
      .messages({
        'string.pattern.base': 'Please enter a valid phone number'
      }),
    company: Joi.string()
      .max(100)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Company name cannot exceed 100 characters'
      }),
    address: Joi.object({
      street: Joi.string().max(100).trim().allow(''),
      city: Joi.string().max(50).trim().allow(''),
      state: Joi.string().max(50).trim().allow(''),
      zipCode: Joi.string().max(20).trim().allow(''),
      country: Joi.string().max(50).trim().allow('')
    }),
    notes: Joi.string()
      .max(1000)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Notes cannot exceed 1000 characters'
      })
  }),

  update: Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .trim()
      .messages({
        'string.min': 'Customer name must be at least 2 characters long',
        'string.max': 'Customer name cannot exceed 100 characters'
      }),
    email: Joi.string()
      .email()
      .lowercase()
      .trim()
      .messages({
        'string.email': 'Please enter a valid email address'
      }),
    phone: Joi.string()
      .pattern(/^[\+]?[1-9][\d]{0,15}$/)
      .trim()
      .allow('')
      .messages({
        'string.pattern.base': 'Please enter a valid phone number'
      }),
    company: Joi.string()
      .max(100)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Company name cannot exceed 100 characters'
      }),
    address: Joi.object({
      street: Joi.string().max(100).trim().allow(''),
      city: Joi.string().max(50).trim().allow(''),
      state: Joi.string().max(50).trim().allow(''),
      zipCode: Joi.string().max(20).trim().allow(''),
      country: Joi.string().max(50).trim().allow('')
    }),
    notes: Joi.string()
      .max(1000)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Notes cannot exceed 1000 characters'
      })
  })
};

// Lead validation schemas
const leadSchemas = {
  create: Joi.object({
    customerId: Joi.string()
      .hex()
      .length(24)
      .required()
      .messages({
        'string.length': 'Customer ID must be a valid ID',
        'any.required': 'Customer ID is required'
      }),
    title: Joi.string()
      .min(3)
      .max(100)
      .trim()
      .required()
      .messages({
        'string.empty': 'Lead title is required',
        'string.min': 'Lead title must be at least 3 characters long',
        'string.max': 'Lead title cannot exceed 100 characters'
      }),
    description: Joi.string()
      .max(1000)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      }),
    status: Joi.string()
      .valid('New', 'Contacted', 'Converted', 'Lost')
      .default('New'),
    value: Joi.number()
      .min(0)
      .max(10000000)
      .required()
      .messages({
        'number.base': 'Lead value must be a number',
        'number.min': 'Lead value cannot be negative',
        'number.max': 'Lead value cannot exceed 10,000,000'
      }),
    source: Joi.string()
      .max(50)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Source cannot exceed 50 characters'
      }),
    priority: Joi.string()
      .valid('Low', 'Medium', 'High')
      .default('Medium'),
    expectedCloseDate: Joi.date()
      .min('now')
      .allow(null),
    notes: Joi.string()
      .max(1000)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Notes cannot exceed 1000 characters'
      })
  }),

  update: Joi.object({
    title: Joi.string()
      .min(3)
      .max(100)
      .trim()
      .messages({
        'string.min': 'Lead title must be at least 3 characters long',
        'string.max': 'Lead title cannot exceed 100 characters'
      }),
    description: Joi.string()
      .max(1000)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      }),
    status: Joi.string()
      .valid('New', 'Contacted', 'Converted', 'Lost'),
    value: Joi.number()
      .min(0)
      .max(10000000)
      .messages({
        'number.base': 'Lead value must be a number',
        'number.min': 'Lead value cannot be negative',
        'number.max': 'Lead value cannot exceed 10,000,000'
      }),
    source: Joi.string()
      .max(50)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Source cannot exceed 50 characters'
      }),
    priority: Joi.string()
      .valid('Low', 'Medium', 'High'),
    expectedCloseDate: Joi.date()
      .min('now')
      .allow(null),
    notes: Joi.string()
      .max(1000)
      .trim()
      .allow('')
      .messages({
        'string.max': 'Notes cannot exceed 1000 characters'
      })
  })
};

// Query parameter validation
const querySchemas = {
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().trim().allow(''),
    sort: Joi.string().valid('name', 'email', 'createdAt', '-name', '-email', '-createdAt').default('-createdAt')
  }),

  leadQuery: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().valid('New', 'Contacted', 'Converted', 'Lost', 'All').default('All'),
    sort: Joi.string().valid('title', 'value', 'createdAt', '-title', '-value', '-createdAt').default('-createdAt')
  })
};

module.exports = {
  validate,
  userSchemas,
  customerSchemas,
  leadSchemas,
  querySchemas
};
