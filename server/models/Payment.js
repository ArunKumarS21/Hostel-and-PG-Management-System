const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  month: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['paid', 'unpaid', 'partial'],
    default: 'unpaid'
  },
  paidOn: {
    type: Date
  },
  method: {
    type: String,
    enum: ['cash', 'UPI', 'bank_transfer', 'none'],
    default: 'none'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Payment', PaymentSchema);
