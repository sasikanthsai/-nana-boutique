# Sai Balaji Fashions

Customer loyalty and purchase tracking portal.

## Features
- Customer mobile OTP login and profile registration.
- Submit purchase amount, date, optional bill photo and note.
- Requests stay pending until an authorised admin reviews them.
- Customers see only their own records and approved purchase history.
- Separate admin login at `/admin`; no admin link on customer portal.
- Admin approval/rejection and private bill viewing.
- Supabase Row Level Security and purchase audit logging.

## Stack
React + Vite + Supabase Auth + PostgreSQL + private Supabase Storage.

## Local setup
1. Install Node.js 20.19+ or 22.12+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Run `npm run dev`.

## Supabase configuration required
- Enable Phone auth in Authentication → Providers.
- Configure an SMS provider (Twilio, Vonage, or another supported provider); SMS may incur charges.
- Add deployed website URL to Auth URL Configuration.
- Create two admin Auth users using internal login identifiers mapped from the usernames `balaji` and `sasi`, then insert their UUIDs into `public.admin_users` from Supabase SQL Editor. The admin-facing form asks only for username and password; Supabase Auth still needs a backend identity identifier.
- Keep `purchase-bills` private. Never expose service-role keys in browser code.

## Routes
- `/` customer login and registration
- `/customer` customer dashboard
- `/admin` admin login
- `/admin/dashboard` protected admin dashboard

Admin route is not linked from the customer page. Actual authorization is enforced by Supabase roles and RLS, not by hiding the URL.

## Deploy
Deploy the Vite app to Vercel. Add the two Vite environment variables in project settings, deploy, then make the shop QR code point to the deployed site root.
