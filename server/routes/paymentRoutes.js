const express = require('express');
const { getPayments, getTenantPayments, createPayment, updatePayment } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getPayments)
  .post(authorize('Admin'), createPayment);

router
  .route('/:id')
  .put(authorize('Admin'), updatePayment);

router
  .route('/tenant/:tenantId')
  .get(getTenantPayments);

module.exports = router;
