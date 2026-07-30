const Complaint = require('../models/Complaint');
const Tenant = require('../models/Tenant');

// @desc    Get complaints
// @route   GET /api/complaints
// @access  Private
exports.getComplaints = async (req, res, next) => {
  try {
    let query = {};

    // If Tenant, only return their own complaints
    if (req.user.role === 'Tenant') {
      const tenant = await Tenant.findOne({ userId: req.user.id });
      if (!tenant) {
        return res.json({ success: true, count: 0, data: [] });
      }
      query.tenantId = tenant._id;
    }

    const complaints = await Complaint.find(query)
      .populate({
        path: 'tenantId',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'roomId', select: 'roomNumber' }
        ]
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: complaints.length, data: complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Create complaint
// @route   POST /api/complaints
// @access  Private/Tenant
exports.createComplaint = async (req, res, next) => {
  try {
    const { category, description } = req.body;

    const tenant = await Tenant.findOne({ userId: req.user.id });
    if (!tenant) {
      return res.status(400).json({ success: false, message: 'You must be registered as a tenant to raise complaints' });
    }

    const complaint = await Complaint.create({
      tenantId: tenant._id,
      category,
      description,
      status: 'pending'
    });

    const populatedComplaint = await Complaint.findById(complaint._id).populate({
      path: 'tenantId',
      populate: [
        { path: 'userId', select: 'name email phone' },
        { path: 'roomId', select: 'roomNumber' }
      ]
    });

    res.status(201).json({ success: true, data: populatedComplaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id
// @access  Private/Admin
exports.updateComplaint = async (req, res, next) => {
  try {
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const { status } = req.body;
    if (status) {
      complaint.status = status;
      if (status === 'resolved') {
        complaint.resolvedAt = Date.now();
      } else {
        complaint.resolvedAt = undefined;
      }
    }

    await complaint.save();

    const updatedComplaint = await Complaint.findById(complaint._id).populate({
      path: 'tenantId',
      populate: [
        { path: 'userId', select: 'name email phone' },
        { path: 'roomId', select: 'roomNumber' }
      ]
    });

    res.json({ success: true, data: updatedComplaint });
  } catch (error) {
    next(error);
  }
};
