const mongoose = require('mongoose');

const TenantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room'
  },
  idProofUrl: {
    type: String,
    required: false
  },
  checkInDate: {
    type: Date,
    default: Date.now
  },
  checkOutDate: {
    type: Date
  },
  emergencyContact: {
    type: String,
    required: [true, 'Please add an emergency contact']
  },
  status: {
    type: String,
    enum: ['active', 'vacated'],
    default: 'active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Tenant', TenantSchema);
