# DRAPE: Modern Clothing Store

The React frontend for DRAPE, a fashion store with accounts, checkout and order tracking. It uses a separate Node.js, Express and MongoDB API.

**[View the live store](https://fashion-site-beryl.vercel.app)**

The API runs on Render, so the first load can be slow while it wakes up.

## Features

- Home page with a hero slider and category sections
- Category pages for T-shirts, shirts, jeans and trousers, with sorting and filters
- Search across the store
- Product pages with an image gallery, size and colour picker, and size guide
- Shopping cart with quantity controls and an order summary
- Sign up and login, with automatic token refresh
- Checkout with coupons, and payment by Razorpay or cash on delivery
- Product reviews and a wishlist
- Order history, and tracking by order ID for logged-in customers

## Tech stack

- React 18 and React Router
- Vite
- Framer Motion and Lucide icons
- Plain CSS with CSS variables

## Run it locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` in `.env` to the address of the API. Then open http://localhost:5173.

## Project structure

```
src/
  App.jsx        Routes and providers
  components/    Navbar, footer, product card, search bar, size guide
  context/       Cart, login and toast state
  data/          Product data
  pages/         Home, category, product, cart, checkout, orders, tracking, search, login
  services/      API client
```
