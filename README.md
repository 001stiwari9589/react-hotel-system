# Smart Hotel Management System

Full-stack **React + Vite + Tailwind CSS** and **Express + Mongoose (MongoDB)** hotel room booking system.

## Rooms & Pricing (`server/rooms.js`)
- **AC Room (`ac`)**: ₹2,000 / night (Max 3 guests, 10 rooms)
- **Non AC Room (`nonac`)**: ₹1,000 / night (Max 3 guests, 10 rooms)
- **Luxury Room (`luxury`)**: ₹5,000 / night (Max 4 guests, 5 rooms)

## Setup & Run Steps
1. **Install dependencies**:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
2. **Ensure MongoDB is running**:
   - Local MongoDB on `mongodb://127.0.0.1:27017/smarthotel`, **OR**
   - Set `MONGO_URI` environment variable to a MongoDB Atlas connection string.
3. **Run backend & frontend together**:
   ```bash
   npm run dev
   ```
   - Backend API: `http://localhost:5000`
   - Frontend: `http://localhost:5173`

## API Endpoints (`server/index.js`)
- `GET /api/rooms` — Returns `ROOMS` from `server/rooms.js`
- `POST /api/bookings` — Validates dates, guest count, email, 10-digit mobile (`6-9`), checks date overlap, creates booking
- `GET /api/bookings/:code?phone=...` — Fetches booking for `/bill/:code` and `/my-booking`
- `PATCH /api/bookings/:code/cancel` — Cancels booking if `checkIn > today`

## Changed / Added Files
- **Backend**: `server/package.json`, `server/rooms.js`, `server/index.js`
- **Frontend**: `client/package.json`, `client/vite.config.js`, `client/src/index.css`, `client/src/main.jsx`, `client/src/App.jsx`, `client/src/data/roomMeta.js`, `client/src/components/Navbar.jsx`, `client/src/components/Footer.jsx`, `client/src/components/ScrollToTop.jsx`, `client/src/pages/Home.jsx`, `client/src/pages/Rooms.jsx`, `client/src/pages/Booking.jsx`, `client/src/pages/Bill.jsx`, `client/src/pages/MyBooking.jsx`, `client/src/pages/About.jsx`, `client/src/pages/Contact.jsx`, `client/src/pages/NotFound.jsx`
