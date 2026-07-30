const express = require('express');
const { body } = require('express-validator');
const { getComplaints, createComplaint, updateComplaint } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getComplaints)
  .post(
    authorize('Tenant'),
    [
      body('category', 'Invalid category').isIn(['electrical', 'plumbing', 'cleanliness', 'other']),
      body('description', 'Description is required').notEmpty(),
      validate
    ],
    createComplaint
  );

router
  .route('/:id')
  .put(authorize('Admin'), updateComplaint);

module.exports = router;
