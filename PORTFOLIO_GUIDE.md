# Sanish Dalvi Portfolio — Content, Images, Supabase & Deployment Guide

This guide explains how to:
1. Add your ID card photo, project screenshots, and gallery photos.
2. Add or edit projects, certifications, skills, and bio data.
3. Understand when you need a database (and how to wire **Supabase** if you want live cloud admin updates).
4. Deploy the portfolio live to **Vercel** for free.

---

## 1. Two Ways to Update Content & Images

### Option A: Quick Local Edits via the Hidden Admin Tab (`#admin`)
Your portfolio includes a hidden Admin Console that has **no links or buttons pointing to it** on the public site.

- **How to open it:** Visit `http://localhost:5173/#admin` (or `/?admin=1` / `/admin` on your deployed site).
- **What you can manage inside:**
  - **Projects:** Add new projects, reorder (`↑` / `↓`), delete, upload cover images, or paste image URLs. The 2-column grid adjusts automatically to any number of projects.
  - **Certifications:** Add/remove certifications and credential ticker badges. They automatically appear in both the **Milestones & Certifications** slider and the **Resume View**.
  - **ID Photo & Gallery:** Upload a portrait photo for the 3D Lanyard ID card, change `@SanishDalvi` handle, and add/remove photos in the **DepthCarousel** gallery.
  - **Profile & Stats:** Edit your name, email, phone, location, hero bio, and engineering statement.

> **Important Note about Option A:** Right now, edits made in `#admin` are saved in your browser's `localStorage`. That means visitors on *other* devices will only see the default code data unless you either:
> - **Update the source files** (Option B below — no database needed, 100% free), **OR**
> - **Connect Supabase** (Section 3 below — edits in `#admin` sync globally to every visitor).

---

### Option B: Permanent File & Code Updates (No Database Needed)
This is the fastest, cleanest way to make your photos and edits permanent for every visitor when deployed.

#### Step 1: Put your images inside `d:\CV\public\`
Create these folders inside `d:\CV\public\`:
```text
d:\CV\public\
  ├── id-photo.jpg            <-- Your portrait photo for the 3D ID card
  ├── projects\
  │   ├── gridmind.png
  │   ├── shoppulse.png
  │   ├── cropland.png
  │   ├── mlsc.png
  │   └── smartcar.png
  └── gallery\
      ├── pic1.jpg
      ├── pic2.jpg
      └── ...
```
Any file inside `public\` is served directly from `/` (for example, `d:\CV\public\id-photo.jpg` is referenced as `'/id-photo.jpg'`).

#### Step 2: Set your ID Card Photo & Certifications
Open `src/context/PortfolioContext.tsx` and update `DEFAULT_STATE`:
```ts
hero: {
  intro: PORTFOLIO_DATA.hero.intro,
  portraitCaption: PORTFOLIO_DATA.hero.portraitCaption,
  idHandle: '@SanishDalvi',
  idPhoto: '/id-photo.jpg', // <-- Point to your portrait in public/
},
```
Tip: For the cleanest look matching your reference ID card, use a photo with a clean/light background or PNG cutout; the card automatically applies monochrome contrast framing.

In the same `DEFAULT_STATE`, you can add or edit entries in `certifications` and `milestones`.

#### Step 3: Add Project Images & Gallery Photos
Open `src/data/portfolio.ts`:
- **Gallery (`DepthCarousel`):** Replace the `picsum.photos` URLs in `gallery.items`:
  ```ts
  gallery: {
    eyebrow: '// Visual Reel',
    headline: 'Snapshots & Builds',
    items: [
      { image: '/gallery/pic1.jpg', alt: 'ML pipeline workspace' },
      { image: '/gallery/pic2.jpg', alt: 'Hackathon win' },
      // Add as many slides as you want
    ],
  },
  ```
- **Projects:** Add `image: '/projects/your-image.png'` to any project inside `projects.items`:
  ```ts
  {
    id: 'gridmind',
    index: '01',
    title: 'GridMind — Energy Telemetry & Hybrid RAG',
    // ...
    image: '/projects/gridmind.png',
    liveUrl: 'https://lnkd.in/dzrqGiUn',
  }
  ```
  (If `image` is omitted, the card cleanly falls back to the custom SVG telemetry preview.)

> **Remember:** If you previously tested edits in `#admin`, click **Reset** inside `#admin` (or clear `sanish-portfolio-dynamic-v1` in browser `localStorage`) so your browser loads the updated defaults from code.

---

## 2. Do You Need a Database?

| Scenario | Database Needed? | Recommended Setup |
| :--- | :--- | :--- |
| You update projects/certs occasionally by editing code or uploading to `public/` and pushing to GitHub | **No** | Static deploy on Vercel (free, zero maintenance) |
| You want to log into `#admin` from any browser/phone, upload photos, and immediately update the live site for everyone | **Yes** | **Supabase** (Postgres + Storage + Auth) |

---

## 3. How to Connect Supabase (Optional Live Cloud Backend)

If you want `#admin` to save changes globally in the cloud:

### Step 1: Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Copy your **Project URL** and **Anon Public Key** from **Project Settings → API**.
3. Create `d:\CV\.env.local`:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

### Step 2: Create the Database Table & Security Policies (SQL Editor)
Run this SQL inside Supabase **SQL Editor** so anyone can *read* your portfolio, but **only you (authenticated admin)** can update it:

```sql
-- 1. Single-document table storing your dynamic portfolio JSON
create table if not exists public.portfolio_config (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Enable Row Level Security
alter table public.portfolio_config enable row level security;

-- 3. Public visitors can read the portfolio
create policy "Public read portfolio_config"
  on public.portfolio_config
  for select
  to anon, authenticated
  using (true);

-- 4. Only signed-in admin users can insert/update
create policy "Authenticated write portfolio_config"
  on public.portfolio_config
  for all
  to authenticated
  using (true)
  with check (true);
```

### Step 3: Create a Storage Bucket for Images
1. In Supabase, go to **Storage → New Bucket**.
2. Name it `portfolio-media` and set it to **Public bucket**.
3. Add a Storage policy allowing **Public SELECT** (`anon, authenticated`) and **Authenticated INSERT/UPDATE/DELETE** (`authenticated`).
4. In **Authentication → Users**, create **1 admin account** (your email + password) and disable public signups under **Authentication → Providers → Email**.

### Step 4: Wire Supabase Client into the App
1. Install the SDK:
   ```bash
   npm install @supabase/supabase-js
   ```
2. Create `src/lib/supabase.ts`:
   ```ts
   import { createClient } from '@supabase/supabase-js';

   const url = import.meta.env.VITE_SUPABASE_URL;
   const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

   export const supabase = url && key ? createClient(url, key) : null;
   ```
3. Update `PortfolioContext.tsx` to:
   - Fetch row `id = 'main'` from `portfolio_config` on mount (`supabase.from('portfolio_config').select('data').eq('id', 'main').single()`).
   - When signed in inside `AdminPanel.tsx`, save changes with `supabase.from('portfolio_config').upsert({ id: 'main', data })` and upload images to `supabase.storage.from('portfolio-media').upload(...)` instead of storing base64 in `localStorage`.
4. Add a simple email/password login gate at the top of `AdminPanel.tsx` using `supabase.auth.signInWithPassword(...)` so only you can edit live site data.

---

## 4. Deploying to Vercel (Free Hosting)

### Step 1: Push Your Code to GitHub
In `d:\CV`:
```bash
git init
git add .
git commit -m "Build developer portfolio"
git branch -M main
git remote add origin https://github.com/SanishDalvi/YOUR-PORTFOLIO-REPO.git
git push -u origin main
```
*(Note: Keep `.env.local` out of Git — add `.env.local` and `node_modules` and `dist` to `.gitignore`.)*

### Step 2: Deploy on Vercel
1. Sign in at [vercel.com](https://vercel.com) with GitHub and click **Add New → Project**.
2. Import your repository.
3. Verify build settings (auto-detected for Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. If using Supabase, expand **Environment Variables** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Click **Deploy**.

### Step 3: Support `/admin` Path Routing on Vercel (Optional)
Using `/#admin` works automatically without extra config. If you also want `yourdomain.com/admin` to work cleanly on direct refresh, create `d:\CV\vercel.json`:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```
Every future `git push` to `main` automatically rebuilds and redeploys your live portfolio.

