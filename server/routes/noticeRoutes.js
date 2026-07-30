const express = require('express');
const { body } = require('express-validator');
const { getNotices, createNotice, deleteNotice } = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getNotices)
  .post(
    authorize('Admin'),
    [
      body('title', 'Notice title is required').notEmpty(),
      body('description', 'Notice description is required').notEmpty(),
      validate
    ],
    createNotice
  );

router
  .route('/:id')
  .delete(authorize('Admin'), deleteNotice);

module.exports = router;
