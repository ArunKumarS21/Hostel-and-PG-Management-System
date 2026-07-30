const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Please add a room number'],
    unique: true,
    trim: true
  },
  floor: {
    type: Number,
    required: [true, 'Please add a floor number']
  },
  type: {
    type: String,
    required: [true, 'Please add room type'],
    enum: ['single', 'double', 'triple', 'dorm']
  },
  capacity: {
    type: Number,
    required: [true, 'Please add room capacity']
  },
  rentAmount: {
    type: Number,
    required: [true, 'Please add rent amount']
  },
  status: {
    type: String,
    required: [true, 'Please add room status'],
    enum: ['vacant', 'occupied', 'maintenance'],
    default: 'vacant'
  },
  tenants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant'
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Room', RoomSchema);
