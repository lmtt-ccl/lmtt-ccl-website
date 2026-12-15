# Ban Liên Minh Thánh Tâm — Giáo Xứ Chúa Chiên Lành Website

A simple, public website hosted on GitHub Pages. No server or database —
the main page fetches `data.json` on the fly.

## Files

| File | Purpose |
|---|---|
| `index.html` | The public main page. Fetches `data.json` and shows current announcements/events plus the administrator contact. |
| `data.json` | The published content: administrator name/phone, announcements, events. This is the only file you need to change to update the site. |
| `admin.html` | Admin page to add/edit/delete announcements and events (see below). |
| `functions/_middleware.js` | Cloudflare Pages Function: requires HTTP Basic Auth before serving `admin.html`. Inert on GitHub Pages. |
| `worker.js` + `wrangler.toml` | Workers equivalent of the above for deploys via Workers Builds (“From Git repository”): serves the static site and requires the same Basic Auth for `admin.html`. |

## How aging works (automatic, on the main page)

- **Announcements** disappear **30 days (1 month)** after their `date`.
- **Events** are shown through their event day and disappear **the day after**
  their `date`.
- Expired items stay in `data.json` until removed, but are hidden from
  visitors. Use “Remove expired items” on the admin page to tidy the file.

## Admin page (`admin.html`)

Open `admin.html` (linked as “Quản trị” in the footer of the main page).
`admin.html` is protected by HTTP Basic Auth (`functions/_middleware.js` on
Cloudflare Pages, or `worker.js` under Workers Builds): the browser prompts for the admin
username/passcode and the function only serves the admin page on a match
(HTTP 401 otherwise). Credentials default to the shared admin login and can
be overridden with the `ADMIN_USER` / `ADMIN_PASS` environment variables in
Cloudflare. **This only takes effect when deployed on Cloudflare Pages** —
GitHub Pages cannot run functions (see Hosting below). Then you can:

- edit the public administrator name and phone number,
- add/edit/delete announcements (text + date),
- add/edit/delete events (title, date, time, location, description),
- **Save & Publish** in one click (see below), download / import `data.json` as a manual fallback.

> ✏️ **Draft until published:** edits auto-save in the browser’s `localStorage`
> first — visitors keep seeing the last published `data.json` until you click
> **Save & Publish**. That button uploads `data.json` straight to GitHub via
> the GitHub API (one-time token setup below), GitHub Pages then refreshes
> the live site automatically (usually under a minute), the admin page polls
> until the new content is actually live and tells you so, and already-open
> copies of the main page silently re-check `data.json` every minute.

### One-time setup for 1-click publishing (about 2 minutes, once)

This site has no server (GitHub Pages only), so the admin page needs a
GitHub token to commit on your behalf. The token is stored **only in the
admin’s browser** (`localStorage`, or session-only storage if “remember” is
unchecked) — never in this repo’s files — and is fine-grained: access to
this repo only, with Contents “Read and write” and nothing else.

1. On github.com (logged in as the repo owner / a member who can edit it),
   open <https://github.com/settings/personal-access-tokens> →
   **Generate new token** (name it e.g. “LMTT admin page”, pick an expiration).
2. **Repository access:** “Only select repositories” → this repo.
3. **Permissions → Repository permissions:** `Contents: Read and write`.
   Leave everything else off. Generate the token and copy it.
4. In `admin.html` → “Save & Publish”, paste the token, click
   **Save token**, then **Test connection**.

> 🔒 Anyone who can use that browser while a remembered token is saved
> could publish edits to this repo — that is all the token can do. Only set
> this up on your own device; revoke the token at the link above if it leaks.

### Publishing changes (about 1 minute, 1 click)

1. Edit in `admin.html` (changes auto-save in the browser).
2. Click **🚀 Save & Publish to live site**.
   The page uploads `data.json` to GitHub, then checks the live site every
   10 seconds and reports “Live now!” once GitHub Pages has refreshed
   (usually under a minute; it waits up to 3 minutes before warning).
3. Done — the public page fetches `data.json` fresh on load and re-checks
   it every minute while open, so visitors pick the edit up automatically.

**Manual fallback (no token):** click **Download data.json**, upload it to
the repo on github.com (✏️ edit on `data.json`, or **Add file → Upload
files**), commit, wait ~1 minute for Pages, then click **Reset draft to
published data** in `admin.html` so the browser draft syncs with the live file.

You can also edit `data.json` directly on GitHub without the admin page.

To preview an unpublished draft before publishing, use
`index.html?preview=draft` (or the “Preview draft” button on the admin page).
Note: opening pages via `file://` prevents fetching `data.json`, so preview
locally with a tiny web server instead, e.g. `python3 -m http.server`.

## Hosting on GitHub Pages

1. Push these files to the repo (`index.html`, `admin.html`, `data.json`).
2. Repo **Settings → Pages**.
3. Under “Build and deployment”, choose **Deploy from a branch**,
   branch `main`, folder `/ (root)`, then Save.
4. The site goes live at `https://<org-or-user>.github.io/<repo>/`
   after ~1 minute. Every later push to `main` redeploys automatically.

> ⚠️ GitHub Pages cannot run the Basic Auth function. To enable the admin
> login protection, also deploy this repo on Cloudflare, either as a
> **Pages** project (dashboard → Workers & Pages → Create → Pages → Connect
> to Git → select this repo → no build command, output directory `/`; the
> `functions/_middleware.js` is auto-detected) or via **Workers Builds**
> (Create → “From Git repository” → select this repo → production branch
> `main`, build command blank, deploy command `npx wrangler deploy` — this
> uses `wrangler.toml`/`worker.js` in this repo). Either way it redeploys on
> every push to `main`. Optionally set `ADMIN_USER` / `ADMIN_PASS` under the
> project's variables/secrets to override the default credentials. Verify
> with `curl -i https://<your-cloudflare-domain>/admin.html` (expect `401`)
> and `curl -i -u ttml:377537 https://<your-cloudflare-domain>/admin.html`
> (expect `200`).

## `data.json` format

```json
{
  "admin": { "name": "Thư ký", "phone": "(858) 649-9114" },
  "announcements": [
    { "id": "ann-1", "text": "…", "date": "2026-12-12" }
  ],
  "events": [
    { "id": "evt-1", "title": "Tập huấn Ban Liên Minh Thánh Tâm", "date": "2026-12-20",
      "time": "19:00", "location": "Hội trường giáo xứ", "description": "" }
  ]
}
```

Dates are `YYYY-MM-DD`; `time` is 24-hour `HH:MM` (optional).
