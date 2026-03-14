const express = require('express');
const router = express.Router();
const { addCustomer, getCustomers, searchCustomers, getCustomerById } = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addCustomer);
router.get('/', protect, getCustomers);
router.get('/search', protect, searchCustomers);
router.get('/:id', protect, getCustomerById);

module.exports = router;
