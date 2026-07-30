const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Room = require('../models/Room');

// @desc    Get all tenants
// @route   GET /api/tenants
// @access  Private/Admin
exports.getTenants = async (req, res, next) => {
  try {
    const tenants = await Tenant.find()
      .populate('userId', 'name email phone role')
      .populate('roomId', 'roomNumber floor type capacity rentAmount status');
    res.json({ success: true, count: tenants.length, data: tenants });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single tenant
// @route   GET /api/tenants/:id
// @access  Private
exports.getTenant = async (req, res, next) => {
  try {
    const tenant = await Tenant.findById(req.params.id)
      .populate('userId', 'name email phone role')
      .populate('roomId', 'roomNumber floor type capacity rentAmount status');

    if (!tenant) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }

    res.json({ success: true, data: tenant });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/Add tenant
// @route   POST /api/tenants
// @access  Private/Admin
exports.createTenant = async (req, res, next) => {
  try {
    const {
      name, email, password, phone, // For User creation
      userId,                      // If user already exists
      roomId,
      idProofUrl,
      checkInDate,
      emergencyContact
    } = req.body;

    let targetUserId = userId;

    // If userId not provided, create user
    if (!targetUserId) {
      if (!name || !email || !password || !phone) {
        return res.status(400).json({
          success: false,
          message: 'Please provide either an existing userId or user details (name, email, password, phone) to create a new tenant account.'
        });
      }

      // Check if user exists
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({ success: false, message: 'A user with this email already exists' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: 'Tenant',
        phone
      });
      targetUserId = user._id;
    }

    // Check if user is already an active tenant
    const activeTenant = await Tenant.findOne({ userId: targetUserId, status: 'active' });
    if (activeTenant) {
      return res.status(400).json({ success: false, message: 'User is already registered as an active tenant' });
    }

    // Handle room assignment
    let room;
    if (roomId) {
      room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Room not found' });
      }

      if (room.status === 'maintenance') {
        return res.status(400).json({ success: false, message: 'Room is under maintenance' });
      }

      if (room.tenants.length >= room.capacity) {
        return res.status(400).json({ success: false, message: 'Room is already at full capacity' });
      }
    }

    // Create Tenant
    const tenant = await Tenant.create({
      userId: targetUserId,
      roomId: roomId || null,
      idProofUrl: idProofUrl || '',
      checkInDate: checkInDate || Date.now(),
      emergencyContact,
      status: 'active'
    });

    // Update Room occupants if roomId provided
    if (roomId && room) {
      room.tenants.push(tenant._id);
      room.status = room.tenants.length >= room.capacity ? 'occupied' : 'vacant';
      await room.save();
    }

    const populatedTenant = await Tenant.findById(tenant._id)
      .populate('userId', 'name email phone role')
      .populate('roomId', 'roomNumber floor type capacity rentAmount status');

    res.status(201).json({ success: true, data: populatedTenant });
  } catch (error) {
    next(error);
  }
};

// @desc    Update tenant
// @route   PUT /api/tenants/:id
// @access  Private/Admin
exports.updateTenant = async (req, res, next) => {
  try {
    let tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }

    const { roomId, emergencyContact, idProofUrl, checkInDate, status } = req.body;

    // Handle Room change logic
    if (roomId && roomId.toString() !== (tenant.roomId ? tenant.roomId.toString() : '')) {
      // 1. Check new room
      const newRoom = await Room.findById(roomId);
      if (!newRoom) {
        return res.status(404).json({ success: false, message: 'New room not found' });
      }

      if (newRoom.status === 'maintenance') {
        return res.status(400).json({ success: false, message: 'New room is under maintenance' });
      }

      if (newRoom.tenants.length >= newRoom.capacity) {
        return res.status(400).json({ success: false, message: 'New room is at full capacity' });
      }

      // 2. Remove from old room if exists
      if (tenant.roomId) {
        const oldRoom = await Room.findById(tenant.roomId);
        if (oldRoom) {
          oldRoom.tenants = oldRoom.tenants.filter(tId => tId.toString() !== tenant._id.toString());
          oldRoom.status = oldRoom.tenants.length >= oldRoom.capacity ? 'occupied' : 'vacant';
          await oldRoom.save();
        }
      }

      // 3. Add to new room
      newRoom.tenants.push(tenant._id);
      newRoom.status = newRoom.tenants.length >= newRoom.capacity ? 'occupied' : 'vacant';
      await newRoom.save();

      tenant.roomId = roomId;
    }

    if (emergencyContact) tenant.emergencyContact = emergencyContact;
    if (idProofUrl) tenant.idProofUrl = idProofUrl;
    if (checkInDate) tenant.checkInDate = checkInDate;

    // Handle status update (e.g. vacating)
    if (status && status !== tenant.status) {
      if (status === 'vacated') {
        tenant.status = 'vacated';
        tenant.checkOutDate = Date.now();
        // Remove from current room
        if (tenant.roomId) {
          const room = await Room.findById(tenant.roomId);
          if (room) {
            room.tenants = room.tenants.filter(tId => tId.toString() !== tenant._id.toString());
            room.status = room.tenants.length >= room.capacity ? 'occupied' : 'vacant';
            await room.save();
          }
          tenant.roomId = null;
        }
      } else {
        tenant.status = 'active';
        tenant.checkOutDate = undefined;
      }
    }

    await tenant.save();

    const populatedTenant = await Tenant.findById(tenant._id)
      .populate('userId', 'name email phone role')
      .populate('roomId', 'roomNumber floor type capacity rentAmount status');

    res.json({ success: true, data: populatedTenant });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete/Vacate tenant
// @route   DELETE /api/tenants/:id
// @access  Private/Admin
exports.deleteTenant = async (req, res, next) => {
  try {
    const tenant = await Tenant.findById(req.params.id);

    if (!tenant) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }

    // If tenant is still active, perform vacate actions
    if (tenant.status === 'active') {
      if (tenant.roomId) {
        const room = await Room.findById(tenant.roomId);
        if (room) {
          room.tenants = room.tenants.filter(tId => tId.toString() !== tenant._id.toString());
          room.status = room.tenants.length >= room.capacity ? 'occupied' : 'vacant';
          await room.save();
        }
      }
    }

    // Delete tenant record and the associated user account
    const assocUserId = tenant.userId;
    await tenant.deleteOne();
    if (assocUserId) {
      await User.findByIdAndDelete(assocUserId);
    }

    res.json({ success: true, message: 'Tenant and associated user account deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get self tenant profile
// @route   GET /api/tenants/profile/me
// @access  Private
exports.getMyProfile = async (req, res, next) => {
  try {
    const tenant = await Tenant.findOne({ userId: req.user.id })
      .populate('userId', 'name email phone role')
      .populate({
        path: 'roomId',
        populate: {
          path: 'tenants',
          populate: { path: 'userId', select: 'name phone email' }
        }
      });

    if (!tenant) {
      return res.status(404).json({ success: false, message: 'Tenant profile not found' });
    }

    res.json({ success: true, data: tenant });
  } catch (error) {
    next(error);
  }
};
