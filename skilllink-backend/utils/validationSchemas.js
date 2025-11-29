const Joi = require('joi');

const schemas = {
  // Auth Schemas
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('freelancer', 'client').required(),
    firstName: Joi.string().min(2).max(50).optional(),
    lastName: Joi.string().min(2).max(50).optional(),
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  // Job Schemas
  postJob: Joi.object({
    title: Joi.string().min(5).max(100).required(),
    description: Joi.string().min(20).required(),
    category: Joi.string().optional(),
    budget: Joi.number().min(5).required(),
    location: Joi.string().optional(),
  }),

  // Review Schema
  postReview: Joi.object({
    rating: Joi.number().min(1).max(5).integer().required(),
    comment: Joi.string().max(500).optional(),
  }),
};

module.exports = schemas;