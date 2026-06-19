const express = require('express');
const authenticate = require('../middleware/auth.middleware');
const customer = require('../controllers/customerController');

const router = express.Router();

router.use(authenticate);

router.get('/dashboard', customer.dashboard);

router.get('/profile', customer.profile);
router.put('/profile', customer.validateProfile, customer.updateProfile);
router.post('/profile/avatar', customer.validateAvatar, customer.uploadAvatar);

router.get('/addresses', customer.listAddresses);
router.post('/addresses', customer.validateAddress, customer.createAddress);
router.put('/addresses/:id', customer.validateId, customer.validateAddress, customer.updateAddress);
router.put('/addresses/:id/default', customer.validateId, customer.setDefaultAddress);
router.delete('/addresses/:id', customer.validateId, customer.deleteAddress);

router.get('/measurements', customer.listMeasurements);
router.post('/measurements', customer.validateMeasurement, customer.createMeasurement);
router.put('/measurements/:id', customer.validateId, customer.validateMeasurement, customer.updateMeasurement);
router.delete('/measurements/:id', customer.validateId, customer.deleteMeasurement);

router.get('/tailors', customer.listTailors);

router.get('/orders', customer.listOrders);
router.post('/orders', customer.validateOrder, customer.createOrder);
router.get('/orders/:id', customer.validateId, customer.getOrder);

module.exports = router;
