const customerService = require('../services/customerService');
const {
  idParam,
  profileSchema,
  avatarSchema,
  addressSchema,
  measurementSchema,
  orderSchema,
  validate,
} = require('../validators/customerValidator');

const send = (res, data, message = 'OK', status = 200) => {
  res.status(status).json({ success: true, message, data });
};

const validationError = (res, error) => {
  const errors = error.details.reduce((acc, detail) => {
    acc[detail.path.join('.')] = detail.message;
    return acc;
  }, {});

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
};

const withValidation = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = validate(schema, req[source]);
  if (error) return validationError(res, error);
  req[source === 'body' ? 'validatedBody' : 'validatedParams'] = value;
  next();
};

const controller = {
  validateProfile: withValidation(profileSchema),
  validateAvatar: withValidation(avatarSchema),
  validateAddress: withValidation(addressSchema),
  validateMeasurement: withValidation(measurementSchema),
  validateOrder: withValidation(orderSchema),
  validateId: withValidation(idParam, 'params'),

  async dashboard(req, res, next) {
    try {
      send(res, await customerService.getDashboard(req.user.id));
    } catch (error) {
      next(error);
    }
  },

  async profile(req, res, next) {
    try {
      send(res, await customerService.getProfile(req.user.id));
    } catch (error) {
      next(error);
    }
  },

  async updateProfile(req, res, next) {
    try {
      send(res, await customerService.updateProfile(req.user.id, req.validatedBody), 'Profile updated');
    } catch (error) {
      next(error);
    }
  },

  async uploadAvatar(req, res, next) {
    try {
      send(res, await customerService.uploadAvatar(req.user.id, req.validatedBody.image), 'Avatar updated');
    } catch (error) {
      next(error);
    }
  },

  async listAddresses(req, res, next) {
    try {
      send(res, await customerService.listAddresses(req.user.id));
    } catch (error) {
      next(error);
    }
  },

  async createAddress(req, res, next) {
    try {
      send(res, await customerService.createAddress(req.user.id, req.validatedBody), 'Address created', 201);
    } catch (error) {
      next(error);
    }
  },

  async updateAddress(req, res, next) {
    try {
      send(res, await customerService.updateAddress(req.user.id, req.validatedParams.id, req.validatedBody), 'Address updated');
    } catch (error) {
      next(error);
    }
  },

  async setDefaultAddress(req, res, next) {
    try {
      send(res, await customerService.setDefaultAddress(req.user.id, req.validatedParams.id), 'Default address updated');
    } catch (error) {
      next(error);
    }
  },

  async deleteAddress(req, res, next) {
    try {
      send(res, await customerService.deleteAddress(req.user.id, req.validatedParams.id), 'Address deleted');
    } catch (error) {
      next(error);
    }
  },

  async listMeasurements(req, res, next) {
    try {
      send(res, await customerService.listMeasurements(req.user.id));
    } catch (error) {
      next(error);
    }
  },

  async createMeasurement(req, res, next) {
    try {
      send(res, await customerService.createMeasurement(req.user.id, req.validatedBody), 'Measurement created', 201);
    } catch (error) {
      next(error);
    }
  },

  async updateMeasurement(req, res, next) {
    try {
      send(res, await customerService.updateMeasurement(req.user.id, req.validatedParams.id, req.validatedBody), 'Measurement updated');
    } catch (error) {
      next(error);
    }
  },

  async deleteMeasurement(req, res, next) {
    try {
      send(res, await customerService.deleteMeasurement(req.user.id, req.validatedParams.id), 'Measurement deleted');
    } catch (error) {
      next(error);
    }
  },

  async listTailors(req, res, next) {
    try {
      send(res, await customerService.listTailors());
    } catch (error) {
      next(error);
    }
  },

  async listOrders(req, res, next) {
    try {
      send(res, await customerService.listOrders(req.user.id, req.query));
    } catch (error) {
      next(error);
    }
  },

  async getOrder(req, res, next) {
    try {
      send(res, await customerService.getOrder(req.user.id, req.validatedParams.id));
    } catch (error) {
      next(error);
    }
  },

  async createOrder(req, res, next) {
    try {
      send(res, await customerService.createOrder(req.user.id, req.validatedBody), 'Order created', 201);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = controller;
