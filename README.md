# MERN Hostel & PG Management System

A full-stack web application designed for Hostel and PG owners to manage rooms, assign occupants, log visitor data, post notices, generate rent invoices, and track tenant complaints. Tenants can log in to view room layouts, check their roommates, review rent histories, read notices, and raise repair tickets.

---

## 🚀 Technologies Used

- **Frontend**: React.js (Vite configuration), Tailwind CSS (branding styling), React Router v6, Axios, Lucide React icons, React Hot Toast notifications.
- **Backend**: Node.js, Express.js web framework, JWT & bcryptjs for token credentials security, express-validator schemas.
- **Database**: MongoDB Atlas via Mongoose ODM.

---

## 📂 Project Structure

```
hostel-pg-management/
├── client/                 # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/            # Axios API config with interceptors
│   │   ├── components/     # Layouts (Admin, Tenant), Protected Route
│   │   ├── context/        # AuthState provider
│   │   ├── pages/          # Login, Register, Forgot Password
│   │   │   ├── admin/      # Admin Pages (Dashboard, Rooms, Tenants, Payments, etc.)
│   │   │   └── tenant/     # Tenant Pages (Dashboard, Payments, Complaints, Notices)
│   │   ├── App.jsx         # Routes declare
│   │   ├── index.css       # Tailwind stylesheet
│   │   └── main.jsx        # App mounting driver
│   ├── tailwind.config.js  # Color configurations
│   └── package.json        # Frontend scripts
│
├── server/                 # Node + Express Backend
│   ├── config/             # DB Mongoose connections
│   ├── controllers/        # Route logic drivers
│   ├── middleware/         # JWT verification, express-validator checkers
│   ├── models/             # Mongoose Schemas (User, Room, Tenant, Payment, etc.)
│   ├── routes/             # REST routing endpoints
│   ├── scripts/            # Seed helpers
│   ├── server.js           # Express main server entrypoint
│   └── package.json        # Backend scripts
│
└── .env                    # System variables (MongoDB URI, JWT secret, Ports)
```

---

## 🔑 Environment Variables Setup

Create a `.env` file in the root directory (already present in workspace) and define:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_signing_key_secret
```

---

## 🛠️ Installation & Running instructions

### 1. Seeding Demo Data (Optional but recommended)
Open a terminal in the root workspace folder and execute:
```bash
cd server
npm run dev
# Or run direct seed
node scripts/seed.js
```
This drops the active database and pre-fills it with:
- **Admin**: `admin@hostelpg.com` (password: `admin123`)
- **Tenant**: `tenant@hostelpg.com` (password: `tenant123`)
- Standard room layouts, rental payments, notices, and guest checks.

### 2. Run Backend API Server
```bash
cd server
npm start
```
Runs at `http://localhost:5000`.

### 3. Run Frontend React Web Client
```bash
cd client
npm install
npm run dev
```
Runs at `http://localhost:5173`.

---

## 📡 RESTful Endpoints Schema

Prefix all requests with `/api`. All routes except `/auth` are protected by JWT Bearer authorization headers.

### 🔐 Authentication
- `POST /api/auth/register` - Create user accounts (returns token).
- `POST /api/auth/login` - Authenticate account and retrieve token.
- `POST /api/auth/forgot-password` - Update password.
- `GET /api/auth/me` - Fetch profile details.

### 🏢 Room Inventory
- `GET /api/rooms` - Query rooms inventory list.
- `POST /api/rooms` - Add new room layouts (Admin only).
- `PUT /api/rooms/:id` - Update room details (Admin only).
- `DELETE /api/rooms/:id` - Delete room if unoccupied (Admin only).

### 👥 Tenant Records
- `GET /api/tenants` - List resident entries (Admin only).
- `GET /api/tenants/profile/me` - Retrieve current tenant allotment.
- `POST /api/tenants` - Create account and assign room (Admin only).
- `PUT /api/tenants/:id` - Reassign rooms, update details or vacate (Admin only).
- `DELETE /api/tenants/:id` - Evict and delete account (Admin only).

### 💰 Rental Payments
- `GET /api/payments` - Retrieve payments (Tenants get self records, Admins get all logs).
- `POST /api/payments` - Generate single or bulk monthly bills (Admin only).
- `PUT /api/payments/:id` - Mark payments paid, partial, or unpaid (Admin only).

### ⚠️ Complaints Inbox
- `GET /api/complaints` - View complaints (Admin view all, Tenant view self).
- `POST /api/complaints` - Raise support request (Tenant only).
- `PUT /api/complaints/:id` - Set progress status to In-Progress or Resolved (Admin only).

### 📢 Notices Board
- `GET /api/notices` - Fetch noticeboard entries.
- `POST /api/notices` - Publish utility updates (Admin only).
- `DELETE /api/notices/:id` - Remove announcements (Admin only).

### 📋 Visitor Logs
- `GET /api/visitors` - Log guest logs.
- `POST /api/visitors` - Log new visitor entry (Admin only).
- `PUT /api/visitors/:id/checkout` - Log exit timestamp (Admin only).
