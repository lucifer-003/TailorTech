const Joi = require('joi');

const idParam = Joi.object({
  id: Joi.string().uuid().required(),
});

const profileSchema = Joi.object({
  name: Joi.string().min(2).max(120),
  phone: Joi.string().pattern(/^[0-9]{10}$/).allow('', null),
  bio: Joi.string().max(500).allow('', null),
  address: Joi.string().max(255).allow('', null),
  city: Joi.string().max(120).allow('', null),
  state: Joi.string().max(120).allow('', null),
  postal_code: Joi.string().max(20).allow('', null),
  country: Joi.string().max(120).allow('', null),
}).min(1);

const avatarSchema = Joi.object({
  image: Joi.string().required(),
});

const addressSchema = Joi.object({
  label: Joi.string().max(80).default('Home'),
  recipient_name: Joi.string().min(2).max(120).required(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).required(),
  line1: Joi.string().min(3).max(180).required(),
  line2: Joi.string().max(180).allow('', null),
  city: Joi.string().min(2).max(120).required(),
  state: Joi.string().min(2).max(120).required(),
  postal_code: Joi.string().min(3).max(20).required(),
  country: Joi.string().max(120).default('India'),
  instructions: Joi.string().max(300).allow('', null),
  is_default: Joi.boolean().default(false),
});

const measurementSchema = Joi.object({
  garment_type: Joi.string().max(80).required(),
  fit_preference: Joi.string().max(80).allow('', null),
  chest: Joi.number().positive().precision(2).allow(null),
  waist: Joi.number().positive().precision(2).allow(null),
  hip: Joi.number().positive().precision(2).allow(null),
  shoulder: Joi.number().positive().precision(2).allow(null),
  sleeve_length: Joi.number().positive().precision(2).allow(null),
  inseam: Joi.number().positive().precision(2).allow(null),
  torso_length: Joi.number().positive().precision(2).allow(null),
  arm_hole: Joi.number().positive().precision(2).allow(null),
  notes: Joi.string().max(500).allow('', null),
});

const orderSchema = Joi.object({
  tailor_id: Joi.string().uuid().allow(null),
  title: Joi.string().min(3).max(160).required(),
  description: Joi.string().max(800).allow('', null),
  service_type: Joi.string().valid('alteration', 'stitching', 'repair', 'custom', 'wedding').required(),
  garment_type: Joi.string().max(80).required(),
  garment_color: Joi.string().max(80).allow('', null),
  garment_material: Joi.string().max(120).allow('', null),
  garment_size: Joi.string().max(80).allow('', null),
  base_price: Joi.number().min(0).precision(2).required(),
  discount_percentage: Joi.number().min(0).max(100).precision(2).default(0),
  customer_notes: Joi.string().max(800).allow('', null),
  special_requests: Joi.string().max(800).allow('', null),
  estimated_delivery_date: Joi.date().iso().allow(null),
  items: Joi.array().items(Joi.object({
    description: Joi.string().min(2).max(180).required(),
    quantity: Joi.number().integer().positive().required(),
    unit_price: Joi.number().min(0).precision(2).required(),
    notes: Joi.string().max(300).allow('', null),
  })).min(1).required(),
  appointment: Joi.object({
    appointment_date: Joi.date().iso().required(),
    appointment_time: Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/).required(),
    location_address: Joi.string().min(5).max(300).required(),
    notes: Joi.string().max(300).allow('', null),
    description: Joi.string().max(300).allow('', null),
  }).required(),
  referenceImages: Joi.array().items(Joi.object({
    name: Joi.string().max(180).allow('', null),
    dataUrl: Joi.string().required(),
  })).max(5).default([]),
});

const validate = (schema, data) => schema.validate(data, { abortEarly: false, stripUnknown: true });

module.exports = {
  idParam,
  profileSchema,
  avatarSchema,
  addressSchema,
  measurementSchema,
  orderSchema,
  validate,
};
