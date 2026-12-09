CampusFind AI is a Next.js lost-and-found workflow for campus operations. Phase 2 adds a server-side Supabase workflow for durable reports, private image storage, Gemini vision attributes, explainable candidate matching, and persisted agent events.

## Phase 2 setup

1. Copy `.env.example` to `.env.local` and set the Supabase URL, anon key, service-role key, and Gemini API key.
2. Run `supabase/migrations/0001_campusfind_phase2.sql` in the Supabase SQL editor.
3. Start the app with `npm run dev`.

The service-role key is server-only and must never be prefixed with `NEXT_PUBLIC_`. Without credentials, the existing demo seed remains visible and report submission returns a clear configuration error.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
