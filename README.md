# SalonEase ✦ Book • Beauty • Relax

A single-salon, multi-employee appointment booking web app.
Customers browse services, choose a stylist (or "Any available"), pick a date
and time, and get an instant confirmation. The owner sees today's appointments
on a dashboard.

**Design:** luxury dark charcoal + warm cream + antique gold, elegant serif
headlines, smooth animations — inspired by The Ned Saloon and Moonshine
Saloon, London.

## Run the website (simple steps)

You need Node.js installed. Then, in VS Code's terminal:

```bash
cd client
npm install
npm run dev
```

Open the link it shows (usually http://localhost:5173). That's it.
The page works on its own in demo mode. To save real bookings, also
run the backend below — the page finds it automatically.

To make a production build:

```bash
npm run build
```

## Project structure

```
salonease/
  client/                  React + Vite frontend
    src/
      App.jsx              puts all sections together
      index.css            the whole design system (colours, fonts, animation)
      data/salon.js        services, stylists, reviews, today's appointments
      services/api.js      where backend calls will go (see below)
      hooks/useReveal.js   scroll-reveal animation hook
      components/
        Navbar.jsx  Hero.jsx  Marquee.jsx  About.jsx
        Services.jsx        filterable service menu
        Stylists.jsx
        Booking.jsx         the 5-step booking flow
        Gallery.jsx  Reviews.jsx  OwnerDashboard.jsx
        Cta.jsx  Footer.jsx
  server/                  Express + PostgreSQL + Prisma backend
    prisma/
      schema.prisma        database design (project plan §6)
      migrations/          SQL that creates the tables
      seed.js              fills services, stylists, hours, admin
    src/
      routes/ controllers/ middleware/ validators/
      services/            availability + booking rules
      app.js  server.js
    test/                  unit tests (npm test, no database needed)
```

## How booking works

The booking flow is fully working: service → date (Sundays closed) →
eligible stylist + time slots → details → confirmation with a booking
code like `SE-7K2P9Q`.

- **Backend running:** services, stylists, free times and the booking
  itself come from the real database. The server rechecks the slot
  before confirming, so two people cannot book the same stylist at the
  same time (the second person gets a friendly "just booked" message).
- **Backend not running:** the page quietly uses its in-browser demo
  data instead, so it never looks broken. Demo bookings are not saved.

Guests can book with just name + phone — no account needed. The server
saves them as a customer record behind the scenes. Registered customers
and the owner can also log in (JWT in a secure httpOnly cookie).
Public signup can only create a customer; the owner/admin account is
created only by the seed step below.

## Run the backend (simple steps)

You need a PostgreSQL database. Easiest free option: create one at
[neon.tech](https://neon.tech) and copy its connection string.
(Local PostgreSQL on your own computer also works.)

In a second terminal:

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and fill it in:
`DATABASE_URL` = your PostgreSQL connection string,
`JWT_SECRET` = any long random text,
`ADMIN_EMAIL` / `ADMIN_PASSWORD` = your owner login.

Then create the tables, fill the salon data, and start:

```bash
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Check it works: open http://localhost:4000/health — you should see
`{"data":{"status":"ok",...}}`.

Last, tell the website where the backend is. Copy
`client/.env.example` to `client/.env` (it already contains
`VITE_API_BASE_URL=http://localhost:4000/api`), then start the website
again with `cd client && npm run dev`. Bookings now save for real.

**Owner login:** the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`
(defaults if you did not set them: `admin@salonease.local` /
`change-me-admin` — change these before putting the site online).
Running `npm run db:seed` again is safe: it updates the same services,
stylists and hours without making duplicates, and resets the admin
password to the one in `.env`.

**Good to know:** salon hours are Mon–Sat 10:00–20:00, Sunday closed,
timezone Asia/Karachi, free cancellation up to 4 hours before.
Small schema extensions beyond the plan (documented in
`prisma/schema.prisma`): service `category`/`imageUrl` and stylist
`title`/`rating`/`imageUrl`, so the API can feed the website cards.

Run the backend tests any time (no database needed):

```bash
cd server && npm test
```

## Tech

React · Vite · Tailwind CSS (available, design system in `index.css`) ·
Lucide icons · Google Fonts · Express · PostgreSQL · Prisma · Zod · JWT

Designed & built by Nadia Mahak.
