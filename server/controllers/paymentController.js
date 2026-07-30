const Payment = require('../models/Payment');
const Tenant = require('../models/Tenant');

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private
exports.getPayments = async (req, res, next) => {
  try {
    let query = {};

    // If tenant, they can only see their own payments
    if (req.user.role === 'Tenant') {
      const tenant = await Tenant.findOne({ userId: req.user.id });
      if (!tenant) {
        return res.json({ success: true, count: 0, data: [] });
      }
      query.tenantId = tenant._id;
    } else {
      // Admin can filter by tenantId in query params
      if (req.query.tenantId) {
        query.tenantId = req.query.tenantId;
      }
    }

    const payments = await Payment.find(query)
      .populate({
        path: 'tenantId',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'roomId', select: 'roomNumber rentAmount' }
        ]
      })
      .sort({ year: -1, month: -1, createdAt: -1 });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payments for a specific tenant
// @route   GET /api/payments/tenant/:tenantId
// @access  Private
exports.getTenantPayments = async (req, res, next) => {
  try {
    const tenantId = req.params.tenantId;

    // Security check: Tenants can only check their own payments
    if (req.user.role === 'Tenant') {
      const selfTenant = await Tenant.findOne({ userId: req.user.id });
      if (!selfTenant || selfTenant._id.toString() !== tenantId) {
        return res.status(403).json({ success: false, message: 'Not authorized to view these payments' });
      }
    }

    const payments = await Payment.find({ tenantId })
      .populate({
        path: 'tenantId',
        populate: [
          { path: 'userId', select: 'name email phone' },
          { path: 'roomId', select: 'roomNumber rentAmount' }
        ]
      })
      .sort({ year: -1, month: -1, createdAt: -1 });

    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Create rent invoice (single or bulk generation)
// @route   POST /api/payments
// @access  Private/Admin
exports.createPayment = async (req, res, next) => {
  try {
    const { tenantId, month, year, amount, bulk } = req.body;

    if (bulk) {
      // Bulk generation for all active tenants
      const activeTenants = await Tenant.find({ status: 'active' }).populate('roomId');
      
      let count = 0;
      for (const tenant of activeTenants) {
        if (!tenant.roomId) continue;

        // Check if invoice already exists for this tenant, month, year
        const billExists = await Payment.findOne({
          tenantId: tenant._id,
          month,
          year
        });

        if (!billExists) {
          await Payment.create({
            tenantId: tenant._id,
            month,
            year,
            amount: tenant.roomId.rentAmount,
            status: 'unpaid'
          });
          count++;
        }
      }
      return res.status(201).json({ success: true, message: `Rent generated for ${count} active tenants.` });
    }

    // Single creation
    if (!tenantId || !month || !year || amount === undefined) {
      return res.status(400).json({ success: false, message: 'tenantId, month, year, and amount are required' });
    }

    const billExists = await Payment.findOne({ tenantId, month, year });
    if (billExists) {
      return res.status(400).json({ success: false, message: 'Rent invoice already exists for this tenant and period' });
    }

    const payment = await Payment.create({
      tenantId,
      month,
      year,
      amount,
      status: 'unpaid'
    });

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update payment status/method
// @route   PUT /api/payments/:id
// @access  Private/Admin
exports.updatePayment = async (req, res, next) => {
  try {
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    const { status, method, paidOn, amount } = req.body;

    if (status) payment.status = status;
    if (method) payment.method = method;
    if (amount !== undefined) payment.amount = amount;
    
    if (status === 'paid') {
      payment.paidOn = paidOn || Date.now();
    } else if (status === 'unpaid') {
      payment.paidOn = undefined;
      payment.method = 'none';
    } else if (status === 'partial') {
      payment.paidOn = paidOn || Date.now();
    }

    await payment.save();

    const updatedPayment = await Payment.findById(payment._id).populate({
      path: 'tenantId',
      populate: [
        { path: 'userId', select: 'name email phone' },
        { path: 'roomId', select: 'roomNumber rentAmount' }
      ]
    });

    res.json({ success: true, data: updatedPayment });
  } catch (error) {
    next(error);
  }
};
