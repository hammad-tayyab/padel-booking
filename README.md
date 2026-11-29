# GIKI Padel Court Booking System

> **Microsoft Club · Code2Launch Project** — GIKI Campus

A mobile-first full-stack web app for booking padel courts at GIKI. Players sign up, browse courts, reserve 1-hour slots, and manage their bookings. Includes an AI assistant (Gemini 2.5 Flash) that interprets natural-language requests and pre-fills the booking form.

---

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite (JavaScript), React Router, plain CSS |
| Backend | Supabase (Postgres, Auth, RLS, Edge Functions on Deno) |
| AI | Gemini 2.5 Flash (called server-side only via Edge Function) |
| Deploy | Vercel |

---

## Setup Guide (Step by Step)

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. In the **SQL Editor**, run `supabase/migrations/001_init.sql` *(copy-paste the entire file)*.
3. Then run `supabase/seed.sql` to insert Court 1, 2, 3.

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Fill in your values from the Supabase project dashboard (**Settings → API**):

```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 3. Deploy the Edge Function

```bash
# Install Supabase CLI if you haven't already
npm install -g supabase

# Login and link your project
supabase login
supabase link --project-ref <your-project-ref>

# Set the Gemini API key as a secret (never stored in repo or .env)
supabase secrets set GEMINI_API_KEY=<your-gemini-api-key>

# Deploy the AI function
supabase functions deploy ai-book
```

> **Get a Gemini API key**: [aistudio.google.com](https://aistudio.google.com) → Get API key.

### 4. Auth Settings (For Demo)

In the Supabase dashboard: **Authentication → Settings → Email** → **Disable "Confirm email"**.  
This allows immediate login without email confirmation (recommended for demos).

### 5. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 6. Deploy to Vercel

1. Push the repo to GitHub.
2. Import the repo on [vercel.com](https://vercel.com).
3. Add environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**.
5. Test in an incognito window.

The `vercel.json` file already includes the SPA rewrite rule so deep links work correctly.

---

## RLS Policy Explanation

| Table | Operation | Policy | Why |
|-------|-----------|--------|-----|
| `profiles` | SELECT | `auth.uid() = id` | Users read only their own profile |
| `profiles` | INSERT | `auth.uid() = id` | Users create only their own profile (also done by trigger) |
| `profiles` | UPDATE | `auth.uid() = id` | Users update only their own profile |
| `profiles` | DELETE | `auth.uid() = id` | Users delete only their own profile |
| `courts` | SELECT | `true` (authenticated) | All logged-in users can see courts; no mutations allowed |
| `bookings` | SELECT | `auth.uid() = user_id` | Users see only their own bookings |
| `bookings` | INSERT | `auth.uid() = user_id` | Users create bookings only for themselves |
| `bookings` | UPDATE | `auth.uid() = user_id` (using + with check) | Users can only change their own bookings, and cannot reassign to another user |
| `bookings` | DELETE | `auth.uid() = user_id` | Users cancel only their own bookings |

The `taken_slots` RPC is `SECURITY DEFINER` — it bypasses RLS to aggregate all bookings for a court/day **without exposing individual user_ids** to callers.

---

## Project Structure

```
padel-booking/
├── src/
│   ├── api.js                     ← Only file that talks to Supabase
│   ├── App.jsx                    ← Router + AuthProvider
│   ├── main.jsx
│   ├── index.css                  ← Global styles + design tokens
│   ├── context/
│   │   └── AuthContext.jsx        ← Session state
│   ├── pages/
│   │   ├── Auth.jsx + Auth.css
│   │   ├── Courts.jsx + Courts.css
│   │   └── MyBookings.jsx + MyBookings.css
│   └── components/
│       ├── Navbar.jsx + Navbar.css
│       ├── ProtectedRoute.jsx
│       ├── SlotPicker.jsx + SlotPicker.css
│       ├── BookingCard.jsx + BookingCard.css
│       ├── AiAssistant.jsx + AiAssistant.css
│       ├── Toast.jsx + Toast.css
│       └── ConfirmDialog.jsx + ConfirmDialog.css
├── supabase/
│   ├── migrations/001_init.sql    ← Schema + RLS + trigger + RPC
│   ├── seed.sql                   ← Court 1, 2, 3
│   └── functions/ai-book/index.ts ← Gemini edge function
├── docs/
│   └── REQUIREMENTS.md
├── .env.example
├── vercel.json
└── README.md
```

---

## Final Assignment Checklist

| Requirement | Status |
|-------------|--------|
| React + Vite frontend, no TypeScript | ✅ |
| Supabase backend (Postgres + Auth + RLS + Edge Functions) | ✅ |
| Gemini AI called server-side only | ✅ |
| Vercel deploy config (vercel.json) | ✅ |
| `/auth` page with login/signup toggle + validation | ✅ |
| `/` courts page with slot picker (08:00–22:00, 1-hour) | ✅ |
| Taken slots disabled via `taken_slots` RPC | ✅ |
| Past slots disabled | ✅ |
| AI assistant pre-fills form (never auto-books) | ✅ |
| `/bookings` with upcoming + past, Edit + Cancel | ✅ |
| ConfirmDialog before cancel | ✅ |
| Navbar with links, user name, logout | ✅ |
| Protected routes, redirect unauthenticated → /auth | ✅ |
| `src/api.js` as the only Supabase-touching file | ✅ |
| 3 tables: profiles, courts, bookings | ✅ |
| Exclusion constraint (double-booking prevention) | ✅ |
| `handle_new_user` trigger (security definer) | ✅ |
| RLS on all tables, explicit per-op policies | ✅ |
| `taken_slots` RPC (security definer, auth only) | ✅ |
| Seed: Court 1, 2, 3 | ✅ |
| Edge Function with CORS + auth verify + Gemini | ✅ |
| Gemini key only in Supabase secrets (never in repo) | ✅ |
| Toast messages for success/error | ✅ |
| Loading and empty states on every screen | ✅ |
| All times in Asia/Karachi | ✅ |
| Mobile-first responsive design, light theme, green accent | ✅ |
| `npm run build` passes | ✅ |
| docs/REQUIREMENTS.md with Mermaid flowchart | ✅ |
| README with full step-by-step setup | ✅ |
