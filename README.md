# RentalHub Property Platform

Production-oriented Next.js application for property discovery, landlord and agent listing management, role dashboards, and TECHSTATION administration.

## Features

- Neon PostgreSQL schema for users, properties, images, favourites, viewings, communications, payments, notifications and audit logs
- Role-based CLIENT, LANDLORD, AGENT and TECHSTATION sessions
- Property approval workflow
- GPS coordinates, embedded maps and route tracing
- $5 minimum listing fee enforcement
- Communication-session metadata for call and video-call monitoring
- Responsive RentalHub identity

## Setup

1. Create a Neon database and copy its pooled connection string.
2. Add `DATABASE_URL` and `AUTH_SECRET` to `.env.local`.
3. Run `npm install`.
4. Run `npm run db:migrate`.
5. Run `npm run db:seed` to create demo accounts.
6. Run `npm run dev`.

## Vercel

Add `DATABASE_URL`, `AUTH_SECRET`, and optional `BLOB_READ_WRITE_TOKEN` as Vercel environment variables, then deploy the project. Run the database migration before or immediately after the first deployment.
