const Notice = require('../models/Notice');

// @desc    Get all notices
// @route   GET /api/notices
// @access  Private
exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find()
      .populate('postedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: notices.length, data: notices });
  } catch (error) {
    next(error);
  }
};

// @desc    Create notice
// @route   POST /api/notices
// @access  Private/Admin
exports.createNotice = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    const notice = await Notice.create({
      title,
      description,
      postedBy: req.user.id
    });

    const populatedNotice = await Notice.findById(notice._id).populate('postedBy', 'name email role');

    res.status(201).json({ success: true, data: populatedNotice });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notice
// @route   DELETE /api/notices/:id
// @access  Private/Admin
exports.deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    await notice.deleteOne();

    res.json({ success: true, message: 'Notice removed successfully' });
  } catch (error) {
    next(error);
  }
};
