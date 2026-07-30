const express = require('express');
const { body } = require('express-validator');
const { getRooms, getRoom, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getRooms)
  .post(
    authorize('Admin'),
    [
      body('roomNumber', 'Room number is required').notEmpty(),
      body('floor', 'Floor must be a number').isNumeric(),
      body('type', 'Invalid room type').isIn(['single', 'double', 'triple', 'dorm']),
      body('capacity', 'Capacity must be a number').isNumeric(),
      body('rentAmount', 'Rent amount must be a number').isNumeric(),
      validate
    ],
    createRoom
  );

router
  .route('/:id')
  .get(getRoom)
  .put(authorize('Admin'), updateRoom)
  .delete(authorize('Admin'), deleteRoom);

module.exports = router;
