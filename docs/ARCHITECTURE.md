# Architecture & Billing Design

## System Overview
- **Frontend (`/client`)**: React 19 + Vite SPA with lazy-loaded routes (`React.lazy` + `Suspense`), centralized `client/src/utils/api.js` HTTP client, and `HotelContext` state.
- **Backend (`/server`)**: Express + Mongoose MVC API with Helmet, strict CORS (`CLIENT_URL`), rate limiting on auth/booking/enquiry/VIP routes, `express-validator`, and Multer image uploads (`/server/uploads`).

## Billing & Double-Booking Guarantees
1. **Server-Side Pricing (`server/utils/pricing.js`)**: Client-sent totals are never trusted. `POST /api/bookings/preview` and `POST /api/bookings` compute `nights × roomRate + addOns - promoDiscount`, apply `GST_PERCENT` (default `12%`), and store an immutable `priceBreakdown` snapshot inside `Booking`.
2. **Sequential Invoice Numbers (`server/models/Counter.js`)**: Atomic `findOneAndUpdate` generates `INV-YYYY-XXXXXX` server-side.
3. **Double-Booking Prevention**: `createBooking` runs an overlap check (`existing.checkIn < reqCheckOut && existing.checkOut > reqCheckIn` against `room.totalRooms`) inside a Mongoose transaction session (with automatic fallback on standalone MongoDB).
4. **Cancellation & Refunds**: `FREE_CANCEL_HOURS` (default `24`) determines 100% vs 50% refund server-side when cancelling a paid booking.
