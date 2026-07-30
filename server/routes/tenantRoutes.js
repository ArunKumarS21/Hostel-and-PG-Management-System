const express = require('express');
const { body } = require('express-validator');
const { getTenants, getTenant, createTenant, updateTenant, deleteTenant, getMyProfile } = require('../controllers/tenantController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router.get('/profile/me', getMyProfile);

router
  .route('/')
  .get(authorize('Admin'), getTenants)
  .post(
    authorize('Admin'),
    [
      body('emergencyContact', 'Emergency contact is required').notEmpty(),
      validate
    ],
    createTenant
  );

router
  .route('/:id')
  .get(getTenant)
  .put(authorize('Admin'), updateTenant)
  .delete(authorize('Admin'), deleteTenant);

module.exports = router;
