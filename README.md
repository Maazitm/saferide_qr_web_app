# SafeRide QR Studio

React + TypeScript + Vite + Tailwind CSS web app for generating printable SafeRide vehicle QR placards with optional Supabase registry sync.

## Setup

1. Copy your existing `logo.jpeg` into the `assets/` folder (`assets/logo.jpeg`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Leave empty to run in Local QR Mode (`Not verified`).
4. Run locally:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   ```
