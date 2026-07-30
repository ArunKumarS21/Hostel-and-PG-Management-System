const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const Payment = require('../models/Payment');
const Complaint = require('../models/Complaint');
const Notice = require('../models/Notice');
const Visitor = require('../models/Visitor');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Room.deleteMany();
    await Tenant.deleteMany();
    await Payment.deleteMany();
    await Complaint.deleteMany();
    await Notice.deleteMany();
    await Visitor.deleteMany();
    console.log('Cleared existing collections.');

    // 1. Create Users
    // Admin
    const adminUser = await User.create({
      name: 'Hostel Owner',
      email: 'admin@hostelpg.com',
      password: 'admin123', // will be hashed by mongoose pre-save hook
      role: 'Admin',
      phone: '+91 9999988888'
    });

    // Tenant User
    const tenantUser = await User.create({
      name: 'Alex Johnson',
      email: 'tenant@hostelpg.com',
      password: 'tenant123', // will be hashed by mongoose pre-save hook
      role: 'Tenant',
      phone: '+91 9876543210'
    });

    // Extra Tenant User
    const extraUser = await User.create({
      name: 'Sarah Connor',
      email: 'sarah@hostelpg.com',
      password: 'tenant123',
      role: 'Tenant',
      phone: '+91 9888777666'
    });

    console.log('Created Users: Admin, Alex, Sarah');

    // 2. Create Rooms
    const room101 = await Room.create({
      roomNumber: '101',
      floor: 1,
      type: 'single',
      capacity: 1,
      rentAmount: 8000,
      status: 'vacant'
    });

    const room102 = await Room.create({
      roomNumber: '102',
      floor: 1,
      type: 'double',
      capacity: 2,
      rentAmount: 6000,
      status: 'vacant'
    });

    const room201 = await Room.create({
      roomNumber: '201',
      floor: 2,
      type: 'triple',
      capacity: 3,
      rentAmount: 4500,
      status: 'vacant'
    });

    const room301 = await Room.create({
      roomNumber: '301',
      floor: 3,
      type: 'dorm',
      capacity: 6,
      rentAmount: 3000,
      status: 'maintenance'
    });

    console.log('Created Rooms: 101, 102, 201, 301');

    // 3. Create Tenant Records & Assign Rooms
    // Alex to Room 102
    const alexTenant = await Tenant.create({
      userId: tenantUser._id,
      roomId: room102._id,
      idProofUrl: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500',
      emergencyContact: 'Robert Johnson (Father) - +91 9111122222',
      checkInDate: new Date('2026-06-01'),
      status: 'active'
    });

    room102.tenants.push(alexTenant._id);
    room102.status = 'vacant'; // 1/2 occupied, still vacant
    await room102.save();

    // Sarah to Room 101
    const sarahTenant = await Tenant.create({
      userId: extraUser._id,
      roomId: room101._id,
      idProofUrl: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500',
      emergencyContact: 'John Connor (Son) - +91 9333344444',
      checkInDate: new Date('2026-06-15'),
      status: 'active'
    });

    room101.tenants.push(sarahTenant._id);
    room101.status = 'occupied'; // 1/1 occupied, now occupied
    await room101.save();

    console.log('Created Tenant records & assigned rooms.');

    // 4. Create Payments
    // Alex payments
    await Payment.create({
      tenantId: alexTenant._id,
      month: 'June',
      year: 2026,
      amount: 6000,
      status: 'paid',
      paidOn: new Date('2026-06-05'),
      method: 'UPI'
    });

    await Payment.create({
      tenantId: alexTenant._id,
      month: 'July',
      year: 2026,
      amount: 6000,
      status: 'unpaid',
      method: 'none'
    });

    // Sarah payments
    await Payment.create({
      tenantId: sarahTenant._id,
      month: 'July',
      year: 2026,
      amount: 8000,
      status: 'paid',
      paidOn: new Date('2026-07-02'),
      method: 'bank_transfer'
    });

    console.log('Created Payments records.');

    // 5. Create Complaints
    await Complaint.create({
      tenantId: alexTenant._id,
      category: 'electrical',
      description: 'The geyser switch sparks when turned on. Needs replacement.',
      status: 'pending'
    });

    await Complaint.create({
      tenantId: sarahTenant._id,
      category: 'plumbing',
      description: 'Water pressure in the bathroom tap is extremely low.',
      status: 'in-progress'
    });

    console.log('Created Complaints records.');

    // 6. Create Notices
    await Notice.create({
      title: 'PG Main Gate Timings',
      description: 'Kindly note that the PG main gate will be locked at 10:30 PM daily for safety. Residents returning late must notify the warden in advance.',
      postedBy: adminUser._id
    });

    await Notice.create({
      title: 'Scheduled Electrical Inspection',
      description: 'There will be a routine electrical grid inspection on Saturday (July 20) between 10:00 AM and 2:00 PM. Expect temporary power fluctuations.',
      postedBy: adminUser._id
    });

    console.log('Created Announcements/Notices.');

    // 7. Create Visitor Log
    await Visitor.create({
      name: 'David Geller',
      purpose: 'Delivery of food package',
      tenantId: alexTenant._id,
      entryTime: new Date('2026-07-17T12:00:00Z'),
      exitTime: new Date('2026-07-17T12:15:00Z')
    });

    await Visitor.create({
      name: 'Emma Stone',
      purpose: 'Friend visiting',
      tenantId: sarahTenant._id,
      entryTime: new Date('2026-07-17T13:30:00Z') // active visit (no checkout)
    });

    console.log('Created Visitor logs.');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
