# ChitkaraRound1-frontend

React frontend for the Chitkara Full Stack Engineering Challenge (Round 1).

Enter hierarchy edges, submit to the hosted `/bfhl` API, and view trees, cycles, invalid entries, and summary stats.

## Author

- **Name:** Aditi Saini
- **Roll No:** 2310991510
- **Email:** aditi1510.be23@chitkara.edu.in

## Local setup

```bash
npm install
```

Create `.env.local`:

```
VITE_API_URL=http://localhost:3000
```

Run dev server:

```bash
npm run dev
```

## Deploy on Render (Static Site)

1. Push this repo to GitHub.
2. Create a **Static Site** on Render.
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Add environment variable:
   - `VITE_API_URL` = your deployed API base URL (no trailing slash)

Example: `https://chitkararound1-api.onrender.com`

## Stack

- React + Vite
- Plain CSS (no UI library)
