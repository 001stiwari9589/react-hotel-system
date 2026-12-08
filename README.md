# Smart Hotel Room Booking System

A full-stack luxury hotel room booking web application built with **React 19 + Vite + Bootstrap 5** on the frontend and a **Node.js** backend (`records.json` persistence + **Nodemailer** Gmail SMTP notifications).

## Features

- **Luxury Design System**: Deep Navy (`#0b132b`), Gold (`#c9a227`), and Soft Ivory (`#faf8f4`) palette with `Playfair Display` + `Inter` typography, responsive across mobile, tablet, and desktop.
- **Quick Search & Room Filtering**: Search by check-in/check-out dates, guest capacity, category, price sorting, and saved **Wishlist**.
- **Step-by-Step Booking Engine**:
  1. Dates & Guests (with room capacity validation & server-side double-booking prevention)
  2. Guest Details (email & 10-digit phone validation)
  3. Add-Ons & Promo Codes (`WELCOME10`, `LUXURY20`, `ROYAL15`, `SAVE500`, `VIP10`)
  4. Live Price Summary (nights, add-ons, discount, 12% GST, multi-currency display in INR / USD / EUR)
- **Dual Gmail SMTP Email Notifications**:
  - Sends a **New Booking Received** email to `ADMIN_EMAIL` and a **Booking Confirmed** HTML invoice email to the guest.
  - Sends cancellation emails to both admin and guest on booking cancellation.
  - Sends Contact form enquiries directly to `ADMIN_EMAIL`.
- **My Bookings & Printable Invoice (`/bill`)**: Look up bookings, cancel reservations, and print/save PDF invoices.
- **Protected Admin Dashboard (`/admin`)**:
  - Server-validated login (`ADMIN_USER` / `ADMIN_PASS` from `.env`) with HMAC-signed token.
  - Live stats (total bookings, active revenue, confirmed/cancelled counts, occupancy).
  - Searchable/filterable bookings table, status updates, CSV export, and full Room CRUD (add/edit/delete).

## Tech Stack

- **Frontend**: React 19, Vite, Bootstrap 5, `react-router-dom`, `react-icons`
- **Backend**: Node.js (`http`, `crypto`, `fs`), `dotenv`, `nodemailer`, `concurrently`
- **Database**: `records.json` (single source of truth for rooms, bookings, VIP members, and enquiries)

## Setup & Installation

1. **Install dependencies** (root + client):
   ```bash
   npm run install:all
   ```

2. **Configure `.env`** in the project root (copy from `.env.example`):
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ADMIN_EMAIL=your-admin-email@gmail.com
   ADMIN_USER=admin
   ADMIN_PASS=Admin@2026
   ADMIN_SECRET=smart_hotel_admin_secret_2026

   # Gmail App Password (16-char password from myaccount.google.com/apppasswords)
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx
   ```

3. **Run both server and client**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - Test Email Endpoint: `http://localhost:5000/api/test-email`

## Screenshots

- *Home & Quick Booking Bar*: `<!-- Add screenshot here -->`
- *Rooms & Suites*: `<!-- Add screenshot here -->`
- *Step-by-Step Booking*: `<!-- Add screenshot here -->`
- *Admin Dashboard*: `<!-- Add screenshot here -->`
