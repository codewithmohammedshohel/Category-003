# EquipRent — Equipment Rental Platform

EquipRent is a full-stack equipment rental marketplace where owners can list equipment, customers can browse and book items, and admins can manage users, listings, and rentals. Payments are handled securely with Stripe.

## Live URL
- Client: https://client-infj.vercel.app/
- Server: https://equipment-rental-server-black.vercel.app

## Purpose
To provide a transparent and secure platform for renting equipment for construction, photography, transport, agriculture, electronics, and events.

## Key Features
- Email/password authentication with JWT and Google sign-in
- Role-based access control (Customer, Owner, Admin) with protected routes and API middleware
- Home page with banner, featured equipment, categories, reviews, "How It Works", Popular/Recently Added sections, and Framer Motion animations
- All Equipment page with server-side search, filters, sorting, and pagination
- Equipment details page with favorites, booking modal, and Stripe Checkout payment flow (plus Stripe webhook endpoint)
- Customer dashboard: My Rentals (paginated), Favorites, Profile
- Owner dashboard: Add Equipment, My Equipment, My Equipment Rentals, Profile
- Admin dashboard: All Users, All Equipment, All Rentals, analytics summary, recharts charts (admin: monthly bookings/revenue; owner: monthly earnings)
- Automated booking status updates (cron endpoint + local node-cron scheduler)
- Theme toggle (dark/light, persisted in localStorage)

## Tech Stack
- **Client:** Next.js (App Router), React, Tailwind CSS, DaisyUI, Framer Motion, Firebase Auth (Google), Axios, SweetAlert2, React Icons
- **Server:** Node.js, Express.js, MongoDB, JWT, bcryptjs, Stripe, CORS, dotenv

## Project Structure
```text
Category-003/
  client/   # Next.js frontend
  server/   # Express backend
```

## Setup

### 1) Server
```bash
cd server
npm install
cp .env.example .env
# fill in your environment values
npm run dev
```

Server `.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
DB_NAME=equipmentRental
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
CLIENT_URL=http://localhost:3000
```

### 2) Client
```bash
cd client
npm install
cp .env.example .env.local
# fill in your environment values
npm run dev
```

Client `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

## API Highlights
- `POST /api/auth/register` — register user (default role: customer)
- `POST /api/auth/login` — login and receive JWT
- `POST /api/auth/google` — Google login/register (default role: customer)
- `GET /api/equipment` — public equipment listing with search/filter/sort/pagination
- `POST /api/create-checkout-session` — create Stripe checkout session
- `POST /api/payments/confirm` — confirm payment and create booking/payment records
- Role-protected routes for customer/owner/admin dashboards and management actions

## Deployment Notes
- Set server env vars on the hosting platform (MongoDB URI, JWT secret, Stripe secret, CLIENT_URL).
- Set client env vars on Vercel (API URL, Firebase config, Stripe publishable key, imgbb key).
- Ensure CORS allows the deployed client URL.
- Use the provided `server/vercel.json` for Vercel deployment of the Express API.

## NPM Packages Used
### Client
- next, react, react-dom
- tailwindcss, daisyui
- firebase
- axios
- sweetalert2
- framer-motion
- react-icons
- recharts

### Server
- express
- mongodb
- jsonwebtoken
- bcryptjs
- stripe
- cors
- dotenv
- cookie-parser

## Submission Fields
- Admin Email: (add)
- Admin Password: (add)
- Live Site Link: (add)
- Github Repository (server): (add)
- Github Repository (client): (add)
