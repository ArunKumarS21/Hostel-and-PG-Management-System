const mongoose = require('mongoose');

const VisitorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a visitor name'],
    trim: true
  },
  purpose: {
    type: String,
    required: [true, 'Please add a purpose of visit'],
    trim: true
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  entryTime: {
    type: Date,
    default: Date.now
  },
  exitTime: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Visitor', VisitorSchema);
