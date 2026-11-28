<div align="center">

# EmploySync

### Full-Stack Employee Management System

[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Mongoose](https://img.shields.io/badge/Mongoose-9.x-880000?style=for-the-badge&logo=mongoose&logoColor=white)](https://mongoosejs.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Deployed on Render](https://img.shields.io/badge/Deployed%20on-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://render.com)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**EmploySync** is a full-stack Employee Management System that empowers HR teams and employees with a unified platform for managing employee records, tracking daily attendance with check-in/check-out, processing leave applications, generating payslips, and viewing organisation-wide analytics — all behind a role-based access system that separates admin and employee capabilities.

[Live Demo](https://employsync.onrender.com) · [Report a Bug](https://github.com/Vans30m/EmploySync/issues)

</div>

---

## Table of Contents

- [System Overview](#system-overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Directory Structure](#directory-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Authentication Flow](#authentication-flow)
- [Environment Configuration](#environment-configuration)
- [Local Development Setup](#local-development-setup)
- [Security Architecture](#security-architecture)

---

## System Overview

**Problem Solved:** Small and mid-sized organisations lack an affordable, integrated HR platform for employee record management, real-time attendance tracking, structured leave workflows, and automated payslip generation — forcing teams to rely on disconnected spreadsheets and manual processes.

**Core Mission:** Provide a clean, self-hosted HR platform that puts administrators in full control of their workforce data, while giving employees a dedicated portal to track their own attendance, leaves, and payslips.

**Target Audience:** HR managers, company administrators, and employees across organisations of any size.

**Architecture Paradigm:** Monorepo (`employsync-web/`) with a clear client–server separation:
- `client/` → React SPA (Vite + Tailwind CSS v4)
- `server/` → Express REST API (Node.js + Mongoose ODM)

---

## Architecture

```
+----------------------------------------------------------------------+
|                         CLIENT LAYER                                 |
|                                                                      |
|   +------------------------------------------------------------+     |
|   |   React SPA (Vite + JSX)                                   |     |
|   |   React Router v7 · Tailwind CSS v4 · React Hot Toast      |     |
|   |   Axios · date-fns · Lucide React                          |     |
|   +-----------------------------+------------------------------+     |
+----------------------------------------------------------------------+
                 |  HTTPS REST (JWT Bearer)
                 v
+----------------------------------------------------------------------+
|                    API LAYER (Express 5)                             |
|                                                                      |
|  +----------+ +-------------+ +------------+ +----------------+     |
|  | /api/auth| |/api/employees| |/api/profile| |/api/attendance |     |
|  +----------+ +-------------+ +------------+ +----------------+     |
|  +----------+ +-------------+ +---------------+                     |
|  | /api/leave| |/api/payslips| |/api/dashboard |                    |
|  +----------+ +-------------+ +---------------+                     |
|                                                                      |
|  Middleware Stack:                                                   |
|  [CORS] -> [express.json] -> [multer] -> [protect (JWT)]            |
|  -> [protectAdmin (role guard)]                                      |
+---+------------------------------------------------------------------+
    |
    v
+-------------------------------+
|   DATABASE LAYER (MongoDB)    |
|   Mongoose ODM                |
|   5 Collections:              |
|   User · Employee             |
|   Attendance · LeaveApplication|
|   Payslip                     |
+-------------------------------+
```

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | `^19.3.1` | Core UI framework |
| Vite | `^8.4.0` | Build tool & dev server |
| React Router DOM | `^7.18.7` | Client-side routing |
| Tailwind CSS | `^4.3.5` | Utility-first styling (v4 via Vite plugin) |
| `@tailwindcss/vite` | `^4.3.5` | Vite integration for Tailwind v4 |
| Axios | `^1.21.1` | HTTP client for API calls |
| Lucide React | `^1.82.0` | Icon library |
| React Hot Toast | `^2.6.1` | Toast notification system |
| `date-fns` | `^4.4.0` | Date manipulation utilities |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | `20.x` | Runtime environment |
| Express | `^5.3.0` | HTTP framework |
| `mongoose` | `^9.13.1` | MongoDB ODM with schema validation |
| `bcrypt` | `^6.0.0` | Password hashing |
| `jsonwebtoken` | `^9.0.3` | JWT issuance & verification |
| `multer` | `^2.5.0` | Multipart form-data parsing |
| `cors` | `^2.8.6` | Cross-Origin Resource Sharing |
| `dotenv` | `^18.0.10` | Environment variable loading |
| `nodemon` | `^3.1.14` | Hot-reload dev runner |

### Database

| Technology | Details | Purpose |
|---|---|---|
| MongoDB Atlas | Hosted cluster | Primary document database |
| Mongoose | `^9.13.1` | Schema definition, validation, relationships |

---

## Directory Structure

```
EmploySync/
+-- README.md
+-- employsync-web/
    +-- .gitignore
    |
    +-- client/                          # React + Vite SPA
    |   +-- index.html
    |   +-- vite.config.js               # Vite config with Tailwind v4 plugin
    |   +-- .env.example                 # Frontend env template
    |   +-- public/
    |   |   +-- favicon.svg
    |   |   +-- icons.svg
    |   +-- src/
    |       +-- App.jsx                  # Root: routing tree, Toaster
    |       +-- main.jsx                 # Entry: React root mount
    |       +-- index.css                # Global styles + Tailwind directives
    |       +-- api/
    |       |   +-- axios.js             # Axios instance with base URL & auth header
    |       +-- assets/
    |       |   +-- assets.jsx           # Static asset imports
    |       +-- context/
    |       |   +-- AuthContext.jsx      # AuthContext: JWT storage, session, role
    |       +-- components/
    |       |   +-- AdminDashboard.jsx          # Admin analytics overview panel
    |       |   +-- EmployeeDashboard.jsx       # Employee-facing dashboard view
    |       |   +-- EmployeeCard.jsx            # Employee summary card component
    |       |   +-- EmployeeForm.jsx            # Add / Edit employee modal form
    |       |   +-- LoginForm.jsx               # Role-specific login form (admin/employee)
    |       |   +-- LoginLeftSide.jsx           # Login page branding/illustration panel
    |       |   +-- ProfileForm.jsx             # User profile edit form
    |       |   +-- Sidebar.jsx                 # Responsive sidebar navigation
    |       |   +-- Loading.jsx                 # Full-page loading spinner
    |       |   +-- ChangePasswordModal.jsx     # Inline password change modal
    |       |   +-- attendance/
    |       |   |   +-- AttendanceHistory.jsx   # Tabular attendance log view
    |       |   |   +-- AttendanceStats.jsx     # Attendance summary stats cards
    |       |   |   +-- CheckInButton.jsx       # One-click check-in / check-out button
    |       |   +-- leave/
    |       |   |   +-- ApplyLeaveModal.jsx     # Leave application modal form
    |       |   |   +-- LeaveHistory.jsx        # Employee / admin leave history table
    |       |   +-- payslip/
    |       |       +-- GeneratePayslipForm.jsx # Admin payslip generation form
    |       |       +-- PayslipList.jsx         # Paginated payslip list with print action
    |       +-- pages/
    |           +-- LoginLanding.jsx     # Role selection landing (Admin / Employee)
    |           +-- Layout.jsx           # Authenticated shell: Sidebar + Outlet
    |           +-- Dashboard.jsx        # Role-aware dashboard (admin vs employee)
    |           +-- Employees.jsx        # Employee directory with CRUD (admin only)
    |           +-- Attendance.jsx       # Attendance tracking page
    |           +-- Leave.jsx            # Leave management page
    |           +-- Payslips.jsx         # Payslip listing & generation page
    |           +-- Settings.jsx         # Profile & password settings page
    |           +-- PrintPayslip.jsx     # Printable payslip view (/print/payslips/:id)
    |
    +-- server/                          # Express REST API
        +-- server.js                    # Bootstrap: DB connect, middleware, route mounting
        +-- seed.js                      # Database seeder script
        +-- .env.example                 # Backend env template
        +-- config/
        |   +-- db.js                    # Mongoose connection
        +-- constants/
        |   +-- departments.js           # Enum: list of valid department names
        +-- middleware/
        |   +-- auth.js                  # protect (JWT verify) + protectAdmin (role guard)
        +-- models/
        |   +-- User.js                  # User schema (email, password, role)
        |   +-- Employee.js              # Employee profile schema (linked to User)
        |   +-- Attendance.js            # Daily attendance record schema
        |   +-- LeaveApplication.js      # Leave request schema
        |   +-- Payslip.js               # Monthly payslip schema
        +-- controllers/
        |   +-- authController.js        # Login, session fetch, change password
        |   +-- employeeController.js    # Employee CRUD (admin)
        |   +-- profileController.js     # Profile view & update (self)
        |   +-- attendanceController.js  # Clock-in/out, attendance history
        |   +-- leaveController.js       # Apply, list, approve/reject leaves
        |   +-- payslipController.js     # Generate, list, fetch payslips
        |   +-- dashboardController.js   # Aggregated org-wide dashboard stats
        +-- routes/
            +-- authRoutes.js            # /api/auth
            +-- employeeRoutes.js        # /api/employees
            +-- profileRoutes.js         # /api/profile
            +-- attendanceRoutes.js      # /api/attendance
            +-- leaveRoutes.js           # /api/leave
            +-- payslipRoutes.js         # /api/payslips
            +-- dashboardRoutes.js       # /api/dashboard
```

---

## Database Schema

The database is a **MongoDB Atlas** cluster managed via **Mongoose v9**.

### Core Models

#### `User`
Authentication entity. Credentials and role only — profile data lives in `Employee`.

| Field | Type | Notes |
|---|---|---|
| `email` | `String` unique | Login identifier; trimmed, lowercased |
| `password` | `String` | bcrypt hash |
| `role` | `String` enum | `"admin"` or `"employee"` (default `"employee"`) |
| `createdAt` / `updatedAt` | `Date` | Auto-managed timestamps |

#### `Employee`
Extended employee profile linked 1:1 to a `User` document.

| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` ref `User` | Unique FK to the auth User |
| `firstName` / `lastName` | `String` | Display name |
| `email` | `String` | Contact email (may differ from login) |
| `phone` | `String` | Contact phone number |
| `position` | `String` | Job title |
| `department` | `String` enum | One of 10 predefined departments |
| `basicSalary` | `Number` | Base monthly salary |
| `allowances` | `Number` | Monthly allowances |
| `deductions` | `Number` | Monthly deductions |
| `employmentStatus` | `String` enum | `"active"` or `"inactive"` (default `"active"`) |
| `joinDate` | `Date` | Date of joining |
| `isDeleted` | `Boolean` | Soft-delete flag (default `false`) |
| `bio` | `String` | Short employee bio |

**Valid Departments:** `Engineering`, `Human Resources`, `Finance`, `IT Support`, `Marketing`, `Sales`, `Operations`, `Design`, `Legal`, `Product`

#### `Attendance`
One record per employee per day. Unique compound index on `(employeeId, date)`.

| Field | Type | Notes |
|---|---|---|
| `employeeId` | `ObjectId` ref `Employee` | Employee reference |
| `date` | `Date` | Calendar date of record |
| `checkIn` | `Date` | Check-in timestamp |
| `checkOut` | `Date` | Check-out timestamp |
| `status` | `String` enum | `"present"`, `"absent"`, or `"late"` (default `"present"`) |
| `workingHours` | `Number` | Computed total hours worked |
| `dayType` | `String` enum | `"full_day"`, `"three_quarter_day"`, `"half_day"`, `"short_day"`, or `null` |

#### `LeaveApplication`
A leave request submitted by an employee, reviewed by an admin.

| Field | Type | Notes |
|---|---|---|
| `employeeId` | `ObjectId` ref `Employee` | Requesting employee |
| `type` | `String` enum | `"sick"`, `"casual"`, or `"annual"` |
| `startDate` / `endDate` | `Date` | Leave date range |
| `reason` | `String` | Reason for leave |
| `status` | `String` enum | `"pending"` (default), `"approved"`, `"rejected"` |

#### `Payslip`
Monthly payslip generated by admin for an employee.

| Field | Type | Notes |
|---|---|---|
| `employeeId` | `ObjectId` ref `Employee` | Employee reference |
| `month` | `Number` | Month number (1–12) |
| `year` | `Number` | Calendar year |
| `basicSalary` | `Number` | Base salary for the month |
| `allowances` | `Number` | Allowances for the month |
| `deductions` | `Number` | Deductions for the month |
| `netSalary` | `Number` | `basicSalary + allowances - deductions` |

### Entity Relationship Overview

```
User --1:1--> Employee --1:N--> Attendance
                       --1:N--> LeaveApplication
                       --1:N--> Payslip
```

---

## API Reference

All routes are served from the backend base URL (default: `http://localhost:4000`).

> **Auth Header:** `Authorization: Bearer <jwt_token>`  
> Lock = Requires authentication &nbsp;|&nbsp; Admin = Requires admin role

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Returns `"Server is running"` |

---

### Authentication — `/api/auth/`

| Method | Endpoint | Body | Auth | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | `{ email, password }` | No | Validate credentials, return signed JWT with `{ userId, role, email }` payload |
| `GET` | `/api/auth/session` | — | Lock | Return current session user data from JWT |
| `POST` | `/api/auth/change-password` | `{ currentPassword, newPassword }` | Lock | Verify current password, hash and save new password |

---

### Employees — `/api/employees/` (Admin only)

| Method | Endpoint | Body | Auth | Description |
|---|---|---|---|---|
| `GET` | `/api/employees/` | — | Lock + Admin | List all non-deleted employees with linked user data |
| `POST` | `/api/employees/` | `{ firstName, lastName, email, phone, position, department, basicSalary, allowances, deductions, joinDate }` | Lock + Admin | Create a User account + Employee profile; returns JWT for the new user |
| `PUT` | `/api/employees/:id` | Partial employee fields | Lock + Admin | Update employee profile fields |
| `DELETE` | `/api/employees/:id` | — | Lock + Admin | Soft-delete employee (`isDeleted = true`) |

---

### Profile — `/api/profile/`

| Method | Endpoint | Body | Auth | Description |
|---|---|---|---|---|
| `GET` | `/api/profile/` | — | Lock | Fetch the authenticated user's own employee profile |
| `POST` | `/api/profile/` | `{ phone?, bio? }` | Lock | Update profile fields (employees update their own record) |

---

### Attendance — `/api/attendance/`

| Method | Endpoint | Body / Query | Auth | Description |
|---|---|---|---|---|
| `POST` | `/api/attendance/` | — | Lock | Clock in or clock out; toggles between check-in and check-out for today's record |
| `GET` | `/api/attendance/` | `?employeeId=&month=&year=` | Lock | Fetch attendance records; admin can query any employee, employees see only their own |

---

### Leave — `/api/leave/`

| Method | Endpoint | Body | Auth | Description |
|---|---|---|---|---|
| `POST` | `/api/leave/` | `{ type, startDate, endDate, reason }` | Lock | Submit a new leave application |
| `GET` | `/api/leave/` | — | Lock | List leave applications; admin sees all, employees see only their own |
| `PATCH` | `/api/leave/:id` | `{ status }` | Lock + Admin | Approve or reject a pending leave application |

---

### Payslips — `/api/payslips/`

| Method | Endpoint | Body | Auth | Description |
|---|---|---|---|---|
| `POST` | `/api/payslips/` | `{ employeeId, month, year, basicSalary, allowances, deductions }` | Lock + Admin | Generate a payslip; `netSalary` is auto-computed |
| `GET` | `/api/payslips/` | — | Lock | List payslips; admin sees all, employees see only their own |
| `GET` | `/api/payslips/:id` | — | Lock | Fetch a single payslip by ID (for print view) |

---

### Dashboard — `/api/dashboard/`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/` | Lock | Return aggregated org-wide stats: total employees, today's attendance summary, pending leaves, recent payslips |

---

## Authentication Flow

EmploySync uses **email/password authentication** with role-based JWT access tokens.

```
1. Admin or Employee navigates to their portal:
   +-- /login/admin    -> Admin Portal
   +-- /login/employee -> Employee Portal

2. POST /api/auth/login { email, password }
   +-- bcrypt.compare(password, user.passwordHash)
   +-- jwt.sign({ userId, role, email }, JWT_SECRET, { expiresIn: '7d' })
   +-- Return: { token, user: { _id, email, role } }

3. Frontend (AuthContext.jsx):
   +-- Stores JWT in localStorage
   +-- Attaches Authorization: Bearer <token> to every Axios request
   +-- Decodes role to determine which dashboard to render

4. Subsequent API calls:
   +-- protect middleware: jwt.verify(token, JWT_SECRET)
   +-- Attaches req.session = { userId, role, email }
   +-- protectAdmin middleware (admin-only routes): checks req.session.role === 'admin'

5. Session restore on page reload:
   +-- GET /api/auth/session with stored JWT
   +-- Returns current user object; revokes session if token is expired
```

### Role Capabilities

| Capability | Admin | Employee |
|---|:---:|:---:|
| View all employees | ✅ | ❌ |
| Create / Edit / Delete employees | ✅ | ❌ |
| View own profile | ✅ | ✅ |
| Update own profile | ✅ | ✅ |
| Clock in / Clock out | ✅ | ✅ |
| View all attendance records | ✅ | ❌ |
| View own attendance | ✅ | ✅ |
| Apply for leave | ✅ | ✅ |
| Approve / Reject leave | ✅ | ❌ |
| Generate payslips | ✅ | ❌ |
| View own payslips | ✅ | ✅ |
| View dashboard analytics | ✅ | ✅ |

---

## Environment Configuration

### Backend `employsync-web/server/.env`

| Variable | Required | Description | Example |
|---|---|---|---|
| `MONGODB_URI` | Required | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/employsync` |
| `JWT_SECRET` | Required | Secret for JWT signing & verification | Any 32+ character random string |
| `ADMIN_EMAIL` | Required | Default admin account email used by seeder | `admin@employsync.com` |
| `PORT` | Optional | HTTP server port (default: `4000`) | `4000` |

### Frontend `employsync-web/client/.env`

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_BASE_URL` | Required | Backend base URL — no trailing slash | `http://localhost:4000` |
| `VITE_EMAILJS_SERVICE_ID` | Optional | EmailJS service ID for transactional emails | `service_xxxxxxx` |
| `VITE_EMAILJS_PUBLIC_KEY` | Optional | EmailJS public key | `xxxxxxxxxxxxxxx` |
| `VITE_EMAILJS_WELCOME_TEMPLATE_ID` | Optional | EmailJS template ID for new employee welcome emails | `template_xxxxxxx` |
| `VITE_EMAILJS_NOTIFICATION_TEMPLATE_ID` | Optional | EmailJS template ID for leave & payslip notifications | `template_xxxxxxx` |

---

## Local Development Setup

### Prerequisites

- **Node.js** `20.x` or later — [download](https://nodejs.org)
- **npm** `10.x` or later (bundled with Node)
- **MongoDB Atlas** account — free tier at [mongodb.com/atlas](https://mongodb.com/atlas)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/Vans30m/EmploySync.git
cd EmploySync/employsync-web
```

### Step 2 — Backend Setup

```bash
cd server
```

Create and populate `.env` (see [Environment Configuration](#environment-configuration)):

```bash
cp .env.example .env   # then fill in your values
```

Minimum required for local dev:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/employsync
JWT_SECRET=your-super-secret-jwt-key-at-least-32-chars
ADMIN_EMAIL=admin@employsync.com
```

Install dependencies:

```bash
npm install
```

(Optional) Seed the database with a default admin account and sample employees:

```bash
npm run seed
```

Start the development server:

```bash
npm run server
# -> Server listening on port 4000
```

### Step 3 — Frontend Setup

```bash
cd ../client
```

Create and populate `.env`:

```bash
cp .env.example .env
```

```env
VITE_BASE_URL=http://localhost:4000
```

Install dependencies:

```bash
npm install
```

Start the Vite dev server:

```bash
npm run dev
# -> Vite dev server at http://localhost:5173
```

### Step 4 — Verify the Stack

```bash
curl http://localhost:4000/
# -> Server is running
```

Open **`http://localhost:5173/login`** in your browser. Navigate to `/login/admin` to sign in as admin or `/login/employee` to sign in as an employee.

---

## Security Architecture

| Layer | Mechanism | Configuration |
|---|---|---|
| **JWT Authentication** | `jsonwebtoken` | 7-day access tokens; `{ userId, role, email }` payload; verified on every protected route |
| **Password Hashing** | `bcrypt` | bcrypt with default salt rounds; raw passwords never stored |
| **Role-Based Access Control** | `protectAdmin` middleware | Admin-only routes enforce `req.session.role === 'admin'`; employees cannot escalate privileges |
| **CORS** | `cors` middleware | Configured to allow frontend origin; all other origins blocked |
| **Soft Deletes** | `isDeleted` flag on `Employee` | Deleted employees are hidden from queries but data is preserved |
| **Input Sanitisation** | Mongoose schema enums & `required` | `role`, `department`, `status`, `type` fields restricted to known enum values; prevents invalid data injection |
| **Environment Isolation** | `.env` + `dotenv` | Secrets never committed; `.gitignore` covers `server/.env` and `client/.env` |

---

<div align="center">

Built with ❤️ by **Vans30m**

</div>
