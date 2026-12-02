# Sindh Bazaar
Next.js 14 + PostgreSQL (Neon). Auth (JWT cookie), product CRUD (admin), cart CRUD, transactional checkout.
## Run
1. Create a free DB at neon.tech, run `schema.sql` in its SQL editor.
2. `cp .env.example .env.local` and fill DATABASE_URL, JWT_SECRET.
3. `npm install && npm run dev`
## Deploy
Push to GitHub, import in Vercel, add the same two env vars.
