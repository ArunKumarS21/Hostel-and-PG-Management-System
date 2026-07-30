const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['electrical', 'plumbing', 'cleanliness', 'other']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved'],
    default: 'pending'
  },
  resolvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
