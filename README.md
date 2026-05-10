# Message App (Next.js + Supabase)

Minimal realtime messaging app using Next.js and Supabase Realtime.

Setup

1. Create a Supabase project and note `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
2. In Supabase SQL editor run `db/init.sql` to create the `messages` table.
3. Locally create a `.env.local` with:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

Run locally

```bash
npm install
npm run dev
```

Deploy

- Set the same env vars in Vercel project settings and deploy.
