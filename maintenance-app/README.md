# Avaneesh Maintenance App

A full-stack apartment maintenance tracker with a public dashboard and a password-protected admin panel.

---

## Features

- Public dashboard — anyone with the link can view pending dues, charts, and unit-level details
- Admin login — only you can add, edit, delete records or mark units as paid
- Live updates — dashboard refreshes automatically when admin makes changes
- Export to Excel — one-click download of all records with a summary sheet
- Fully hosted — shareable URL via Netlify (free)

---

## Step-by-step setup

### Step 1 — Set up Supabase database

1. Go to [supabase.com](https://supabase.com) and open your project
2. Click **SQL Editor** in the left sidebar
3. Open the file `supabase_setup.sql` from this folder
4. Paste the entire contents into the SQL editor and click **Run**
5. This creates the table, sets permissions, and seeds all your existing data

### Step 2 — Create your admin user in Supabase

1. In Supabase, go to **Authentication → Users**
2. Click **Add user → Create new user**
3. Enter your email and a strong password
4. Click **Create user** — this is your admin login

### Step 3 — Get your Supabase API keys

1. In Supabase, go to **Project Settings → API**
2. Copy:
   - **Project URL** (looks like `https://abcxyz.supabase.co`)
   - **anon / public** key (the long string under "Project API keys")

### Step 4 — Configure the app

1. In this folder, copy `.env.example` to a new file called `.env.local`
2. Open `.env.local` and fill in your values:

```
REACT_APP_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here
```

### Step 5 — Deploy to Netlify

#### Option A — Netlify Drop (easiest, no account needed)
1. Run `npm install && npm run build` in this folder
2. A `build/` folder will be created
3. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
4. Drag and drop the `build/` folder onto the page
5. You'll get a live URL instantly (e.g. `https://amazing-name-123.netlify.app`)
6. To add env vars: go to **Site settings → Environment variables** and add both `REACT_APP_*` keys, then redeploy

#### Option B — Netlify CLI (recommended for updates)
```bash
npm install -g netlify-cli
npm install
npm run build
netlify deploy --prod
```

#### Option C — GitHub + Netlify (best for ongoing updates)
1. Push this folder to a GitHub repo
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import from Git**
3. Connect your GitHub repo
4. Set build command: `npm run build`
5. Set publish directory: `build`
6. Under **Environment variables**, add your two `REACT_APP_*` keys
7. Click **Deploy site** — every push to GitHub auto-deploys

---

## How to use the admin panel

1. Open your deployed app URL
2. Click **Admin login** in the top right
3. Enter the email and password you created in Step 2
4. You now have access to the **Admin panel** tab with full CRUD controls

### Admin actions
- **+ Add record** — add a new unit
- **Edit** — change amount, status, remarks, or type
- **✓ Paid** — instantly marks a unit as fully paid (sets amount to 0)
- **Del** — permanently deletes a record (with confirmation)
- **⬇ Export Excel** — downloads all records as a formatted .xlsx file with a summary sheet

---

## Local development

```bash
npm install
cp .env.example .env.local
# fill in your Supabase keys in .env.local
npm start
```

App runs at `http://localhost:3000`

---

## File structure

```
src/
  App.js              — root layout, header, routing between views
  App.css             — all styles
  supabaseClient.js   — Supabase connection
  components/
    Dashboard.js      — public read-only view with charts and table
    AdminPanel.js     — admin CRUD interface
    LoginModal.js     — email/password login modal
public/
  index.html
supabase_setup.sql    — run this once in Supabase SQL Editor
netlify.toml          — Netlify SPA routing config
.env.example          — environment variable template
```
