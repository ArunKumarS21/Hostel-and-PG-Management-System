import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Home, Plus, Edit2, Trash2, LayoutGrid, List, Check, AlertTriangle, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null); // null if adding, room object if editing
  const [formData, setFormData] = useState({
    roomNumber: '',
    floor: '',
    type: 'double',
    capacity: 2,
    rentAmount: '',
    status: 'vacant'
  });

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/rooms');
      if (res.data.success) {
        setRooms(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleOpenModal = (room = null) => {
    if (room) {
      setEditingRoom(room);
      setFormData({
        roomNumber: room.roomNumber,
        floor: room.floor,
        type: room.type,
        capacity: room.capacity,
        rentAmount: room.rentAmount,
        status: room.status
      });
    } else {
      setEditingRoom(null);
      setFormData({
        roomNumber: '',
        floor: '',
        type: 'double',
        capacity: 2,
        rentAmount: '',
        status: 'vacant'
      });
    }
    setModalOpen(true);
  };

  const handleInputChange = (e) => {
    const val = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: val
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.roomNumber || formData.floor === '' || !formData.rentAmount) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editingRoom) {
        // Update Room
        const res = await api.put(`/rooms/${editingRoom._id}`, formData);
        if (res.data.success) {
          toast.success(`Room ${formData.roomNumber} updated successfully!`);
          fetchRooms();
          setModalOpen(false);
        }
      } else {
        // Create Room
        const res = await api.post('/rooms', formData);
        if (res.data.success) {
          toast.success(`Room ${formData.roomNumber} added successfully!`);
          fetchRooms();
          setModalOpen(false);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Error saving room');
    }
  };

  const handleDeleteRoom = async (id, roomNo) => {
    if (window.confirm(`Are you sure you want to delete Room ${roomNo}?`)) {
      try {
        const res = await api.delete(`/rooms/${id}`);
        if (res.data.success) {
          toast.success(`Room ${roomNo} deleted successfully`);
          fetchRooms();
        }
      } catch (err) {
        console.error(err);
        toast.error(err.response?.data?.message || 'Failed to delete room');
      }
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesType = filterType === 'all' || room.type === filterType;
    const matchesStatus = filterStatus === 'all' || room.status === filterStatus;
    return matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">Rooms & Lodgings</h1>
          <p className="mt-1 text-sm text-slate-550 dark:text-slate-400">Add, edit, inspect occupants, and monitor PG room inventory.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 transition-all duration-200"
        >
          <Plus className="h-4 w-4" /> Add Room
        </button>
      </div>

      {/* Filters & View Toggles */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-xl bg-white dark:bg-slate-900/40 p-4 border border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div className="flex flex-wrap gap-3">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">All Room Types</option>
            <option value="single" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Single</option>
            <option value="double" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Double</option>
            <option value="triple" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Triple</option>
            <option value="dorm" className="bg-white dark:bg-slate-955 text-slate-800 dark:text-slate-200">Dormitory</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="all" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">All Statuses</option>
            <option value="vacant" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Vacant</option>
            <option value="occupied" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Occupied</option>
            <option value="maintenance" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">Maintenance</option>
          </select>
        </div>

        <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 self-start md:self-auto bg-slate-100 dark:bg-slate-950">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-slate-800 text-indigo-650 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-300'}`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-slate-800 text-indigo-650 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-300'}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-60 items-center justify-center text-indigo-500">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <span className="ml-3 font-medium text-slate-400">Loading PG inventory...</span>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-16 text-center bg-white dark:bg-slate-900/10">
          <Home className="h-10 w-10 text-slate-400 dark:text-slate-500 stroke-1 mb-3" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-300">No rooms found</h3>
          <p className="text-sm text-slate-500 max-w-sm mt-1">Try adjusting your type or status filters or add a new room layout.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Layout */
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredRooms.map((room) => (
            <div key={room._id} className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 overflow-hidden shadow-sm dark:shadow-lg hover:shadow-indigo-500/5 transition-all duration-300 hover:border-slate-350 dark:hover:border-slate-700">
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-805 dark:text-slate-200">Room {room.roomNumber}</h3>
                    <span className="text-[10px] font-semibold text-slate-500 tracking-wide uppercase">Floor {room.floor}</span>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wider capitalize ${
                    room.status === 'vacant' ? 'bg-emerald-500/10 text-emerald-655 dark:text-emerald-400' :
                    room.status === 'occupied' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                    'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                  }`}>
                    {room.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950/60 p-3 border border-slate-150 dark:border-slate-900">
                  <div>
                    <p className="text-slate-500">Rent Amount</p>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">₹{room.rentAmount.toLocaleString()}/mo</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Type</p>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 capitalize">{room.type}</p>
                  </div>
                </div>

                {/* Occupancy Indicator */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Occupancy</span>
                    <span>{room.tenants?.length || 0} / {room.capacity}</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        room.status === 'maintenance' ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(100, ((room.tenants?.length || 0) / room.capacity) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Actions strip */}
              <div className="flex border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 gap-2">
                <button
                  onClick={() => handleOpenModal(room)}
                  className="flex-1 flex justify-center py-1.5 rounded-lg text-xs font-semibold text-indigo-650 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
                >
                  <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                </button>
                <button
                  onClick={() => handleDeleteRoom(room._id, room.roomNumber)}
                  disabled={room.tenants?.length > 0}
                  className="flex-1 flex justify-center py-1.5 rounded-lg text-xs font-semibold text-red-550 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List Layout */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 overflow-hidden shadow-sm dark:shadow-lg transition-colors duration-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-550 dark:text-slate-400 text-xs font-semibold tracking-wider">
                  <th className="p-4">Room No</th>
                  <th className="p-4">Floor</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Capacity</th>
                  <th className="p-4">Rent Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredRooms.map((room) => (
                  <tr key={room._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">Room {room.roomNumber}</td>
                    <td className="p-4 text-slate-650 dark:text-slate-400">{room.floor}</td>
                    <td className="p-4 capitalize text-slate-700 dark:text-slate-300">{room.type}</td>
                    <td className="p-4 text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-indigo-650 dark:text-indigo-400">{room.tenants?.length || 0}</span> / {room.capacity} tenants
                    </td>
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">₹{room.rentAmount.toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                        room.status === 'vacant' ? 'bg-emerald-500/10 text-emerald-650 dark:text-emerald-400' :
                        room.status === 'occupied' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                        'bg-amber-500/10 text-amber-650 dark:text-amber-400'
                      }`}>
                        {room.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(room)}
                          className="rounded-lg p-1.5 text-indigo-655 dark:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room._id, room.roomNumber)}
                          disabled={room.tenants?.length > 0}
                          className="rounded-lg p-1.5 text-red-500 dark:text-red-400 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl dark:shadow-2xl animate-scaleUp">
            <h3 className="text-lg font-bold text-slate-805 dark:text-slate-200 mb-4">
              {editingRoom ? `Edit Room ${editingRoom.roomNumber}` : 'Add New Room layout'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Room Number *</label>
                <input
                  type="text"
                  name="roomNumber"
                  required
                  value={formData.roomNumber}
                  onChange={handleInputChange}
                  placeholder="e.g. 101, B-12"
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Floor Number *</label>
                  <input
                    type="number"
                    name="floor"
                    required
                    value={formData.floor}
                    onChange={handleInputChange}
                    placeholder="e.g. 1"
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-555 dark:text-slate-400 uppercase tracking-wide">Monthly Rent (₹) *</label>
                  <input
                    type="number"
                    name="rentAmount"
                    required
                    value={formData.rentAmount}
                    onChange={handleInputChange}
                    placeholder="e.g. 6500"
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Room Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-850 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="single" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Single</option>
                    <option value="double" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Double</option>
                    <option value="triple" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Triple</option>
                    <option value="dorm" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Dormitory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Capacity (Persons)</label>
                  <input
                    type="number"
                    name="capacity"
                    required
                    value={formData.capacity}
                    onChange={handleInputChange}
                    className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wide">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="mt-1.5 block w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-850 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  <option value="vacant" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Vacant</option>
                  <option value="occupied" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Occupied</option>
                  <option value="maintenance" className="bg-white dark:bg-slate-950 text-slate-805 dark:text-slate-200">Maintenance</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-200 dark:border-slate-800 mt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-indigo-650 text-white hover:bg-indigo-550 hover:shadow-lg hover:shadow-indigo-600/10 transition-all duration-200"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rooms;
