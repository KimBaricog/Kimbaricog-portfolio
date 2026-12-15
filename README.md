# kim.dev — portfolio

React + Vite portfolio styled like a social profile, with a Supabase backend and an `/admin` page for managing projects.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Without Supabase keys the site runs on the starter data in `src/data/projects.js`.

## Connect Supabase (enables /admin)

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**, paste all of `supabase/schema.sql`, click **Run**.
   It creates the `projects` and `messages` tables, the `project-images` storage bucket, security rules and realtime.
   The email allowed to edit is set near the top (`insert into public.admins ...`). Change it there if needed.
3. **Authentication → Users → Add user → Create new user**: use that same email, set a password, tick *Auto Confirm User*.
4. **Authentication → Sign In / Providers**: turn off *Allow new users to sign up* (only you need an account).
5. Copy `.env.example` to `.env.local` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings → API**.
6. Restart `npm run dev`, open `/admin`, sign in, and click **Import the 6 starter projects**. You can also start from scratch.

## Admin

- **Projects:** create, edit, delete, publish/unpublish, reorder, pin. Upload screenshots (the first image becomes the tile cover), write build notes, case study slides and résumé bullets.
- **Messages:** everything sent through the contact chat on `/messages`.
- Changes show up on the public site straight away through Supabase Realtime. No redeploy needed.

## Edit the rest of the content

| What | File |
|---|---|
| Name, bio, email, about page, résumé summary, budget options | `src/data/profile.js` |
| Skill highlights / skill stories | `src/data/skills.js` |
| Starter projects (used before Supabase is connected) | `src/data/projects.js` |
| Profile photo | put e.g. `me.jpg` in `public/` and set `avatar: '/me.jpg'` in `profile.js` |

## Deploy on Vercel

1. Push to GitHub and import the repo in Vercel (framework: Vite).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Environment Variables**.
3. In Supabase **Authentication → URL Configuration**, set the Site URL to your Vercel domain so password-reset links work.

`vercel.json` already rewrites every route to `index.html`, so links like `/project/csulends` work when opened directly.

## Link previews

When the site link is shared in Messenger, iMessage, Discord, LinkedIn, WhatsApp or X, it shows a
preview card (`public/og-image.jpg`, 1200×630) with your name, role and project covers.

- On Vercel the image address is filled in automatically from the production domain.
- With a custom domain, set `VITE_SITE_URL=https://your-domain.com` in Vercel's environment variables and redeploy.
- After changing the card, refresh cached previews with the
  [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) ("Scrape Again").
