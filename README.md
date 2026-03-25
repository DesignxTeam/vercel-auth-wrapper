# vercel-auth-wrapper

A lightweight Next.js authentication layer that password-protects any static site on **Vercel's free tier** — no Pro account required.

Designers can use this to share click-through prototypes (Figma exports, Vite builds, etc.) with clients without exposing them to the public internet.

---

## How it works

```
Browser → Next.js middleware (JWT cookie check)
           ├─ not authenticated → /login page
           └─ authenticated → serves files from /site directory
```

Session tokens are signed JWTs stored in `httpOnly` cookies (7-day expiry). No database needed — users are defined in an environment variable.

---

## Setup

### 1. Clone and install

```bash
git clone <this-repo>
cd vercel-auth-wrapper
npm install
```

### 2. Add your site

Copy your build output (e.g. `npm run build` → `dist/`) into the `site/` directory:

```bash
cp -r /path/to/your/dist/* site/
```

Works with any static build: Vite, Create React App, Figma HTML export, plain HTML, etc. Single-page apps are supported — unknown routes fall back to `site/index.html`.

### 3. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# A random secret for signing session tokens
# Generate one: openssl rand -base64 32
AUTH_SECRET=your-random-secret-here

# Comma-separated username:password pairs
AUTH_USERS=alice:hunter2,bob:correct-horse

# Shown on the login page
APP_NAME=Client Preview — Project Name
```

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`.

---

## Deploy to Vercel

```bash
npx vercel
```

Set the same environment variables in the Vercel project dashboard under **Settings → Environment Variables**:

| Variable | Value |
|----------|-------|
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `AUTH_USERS` | `alice:hunter2,bob:password` |
| `APP_NAME` | `Client Preview` |

Then redeploy:

```bash
npx vercel --prod
```

---

## Multiple users

Add as many users as you need, comma-separated:

```env
AUTH_USERS=alice:securepassword,bob:anotherpassword,charlie:thirdpassword
```

Each user gets their own credentials. There are no roles — all authenticated users see the same content.

---

## Updating the site content

Replace the contents of `site/` and redeploy:

```bash
rm -rf site/* && cp -r /path/to/new/dist/* site/
npx vercel --prod
```

---

## Notes

- **`site/` is gitignored by default.** This keeps client prototype files out of the auth-wrapper repo history. If you want to version the site alongside the wrapper, remove `site/*` from `.gitignore`.
- Passwords are stored in plain text in the env var. This is intentional for simplicity — use strong passwords and rotate them per engagement.
- Session cookies expire after 7 days. Users need to log in again after that.
