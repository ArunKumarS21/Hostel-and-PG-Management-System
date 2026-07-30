const express = require('express');
const { body } = require('express-validator');
const { getVisitors, createVisitor, checkoutVisitor } = require('../controllers/visitorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getVisitors)
  .post(
    authorize('Admin'),
    [
      body('name', 'Visitor name is required').notEmpty(),
      body('purpose', 'Purpose of visit is required').notEmpty(),
      body('tenantId', 'Associated tenant is required').isMongoId(),
      validate
    ],
    createVisitor
  );

router
  .route('/:id/checkout')
  .put(authorize('Admin'), checkoutVisitor);

module.exports = router;
