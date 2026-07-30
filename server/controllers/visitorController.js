const Visitor = require('../models/Visitor');
const Tenant = require('../models/Tenant');

// @desc    Get visitors
// @route   GET /api/visitors
// @access  Private
exports.getVisitors = async (req, res, next) => {
  try {
    let query = {};

    // If tenant, only see their own visitor logs
    if (req.user.role === 'Tenant') {
      const tenant = await Tenant.findOne({ userId: req.user.id });
      if (!tenant) {
        return res.json({ success: true, count: 0, data: [] });
      }
      query.tenantId = tenant._id;
    }

    const visitors = await Visitor.find(query)
      .populate({
        path: 'tenantId',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'roomId', select: 'roomNumber' }
        ]
      })
      .sort({ entryTime: -1 });

    res.json({ success: true, count: visitors.length, data: visitors });
  } catch (error) {
    next(error);
  }
};

// @desc    Check-in visitor
// @route   POST /api/visitors
// @access  Private/Admin
exports.createVisitor = async (req, res, next) => {
  try {
    const { name, purpose, tenantId, entryTime } = req.body;

    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }

    const visitor = await Visitor.create({
      name,
      purpose,
      tenantId,
      entryTime: entryTime || Date.now()
    });

    const populatedVisitor = await Visitor.findById(visitor._id).populate({
      path: 'tenantId',
      populate: [
        { path: 'userId', select: 'name email phone' },
        { path: 'roomId', select: 'roomNumber' }
      ]
    });

    res.status(201).json({ success: true, data: populatedVisitor });
  } catch (error) {
    next(error);
  }
};

// @desc    Check-out visitor
// @route   PUT /api/visitors/:id/checkout
// @access  Private/Admin
exports.checkoutVisitor = async (req, res, next) => {
  try {
    const visitor = await Visitor.findById(req.params.id);

    if (!visitor) {
      return res.status(404).json({ success: false, message: 'Visitor record not found' });
    }

    visitor.exitTime = Date.now();
    await visitor.save();

    const populatedVisitor = await Visitor.findById(visitor._id).populate({
      path: 'tenantId',
      populate: [
        { path: 'userId', select: 'name email phone' },
        { path: 'roomId', select: 'roomNumber' }
      ]
    });

    res.json({ success: true, data: populatedVisitor });
  } catch (error) {
    next(error);
  }
};
