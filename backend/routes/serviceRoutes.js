const express = require('express');
const router = express.Router();
const { addService, getServices, getServicesByCustomer, updateServicePayment } = require('../controllers/serviceController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addService);
router.get('/', protect, getServices);
router.get('/customer/:customerId', protect, getServicesByCustomer);
router.put('/:id/payment', protect, updateServicePayment);

module.exports = router;
