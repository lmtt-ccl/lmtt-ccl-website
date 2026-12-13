# Holy Family Church — Usher Ministry Website

A simple, public website hosted on GitHub Pages. No server or database —
the main page fetches `data.json` on the fly.

## Files

| File | Purpose |
|---|---|
| `index.html` | The public main page. Fetches `data.json` and shows current announcements/events plus the administrator contact. |
| `data.json` | The published content: administrator name/phone, announcements, events. This is the only file you need to change to update the site. |
| `admin.html` | Admin page to add/edit/delete announcements and events (see below). |
| `old_index.hmlt` | The previous (Vietnamese LMTT) page, kept for reference only — not used by the site. |

## How aging works (automatic, on the main page)

- **Announcements** disappear **30 days (1 month)** after their `date`.
- **Events** are shown through their event day and disappear **the day after**
  their `date`.
- Expired items stay in `data.json` until removed, but are hidden from
  visitors. Use “Remove expired items” on the admin page to tidy the file.

## Admin page (`admin.html`)

Open `admin.html` (linked as “Admin” in the footer of the main page) to:

- edit the public administrator name and phone number,
- add/edit/delete announcements (text + date),
- add/edit/delete events (title, date, time, location, description),
- download / import `data.json`.

> ⚠️ **Browser-only until published:** the admin page saves its work in the
> browser's `localStorage` only — by design there is no password or server,
> so it *cannot* change the live site by itself. Visitors keep seeing the
> last published `data.json` until you publish (next section). This also
> means admin edits are private to that browser until then, which is fine
> since nothing here is sensitive beyond the public admin name/phone.

### Publishing changes (about 1 minute)

1. Edit in `admin.html` (changes auto-save in the browser).
2. Click **Download data.json**.
3. On github.com, open this repo → `data.json` → ✏️ edit icon
   (or delete it and use **Add file → Upload files**).
4. Replace the contents with the downloaded file and commit
   (e.g. “Update announcements/events”).
5. Wait ~1 minute for GitHub Pages to refresh, then hard-refresh the site.
6. Back in `admin.html`, click **Reset draft to published data** so the
   browser’s draft syncs with the live file.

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

## `data.json` format

```json
{
  "admin": { "name": "Admin Name", "phone": "(555) 555-5555" },
  "announcements": [
    { "id": "ann-1", "text": "…", "date": "2026-12-12" }
  ],
  "events": [
    { "id": "evt-1", "title": "Usher Training", "date": "2026-12-20",
      "time": "19:00", "location": "Parish Hall", "description": "" }
  ]
}
```

Dates are `YYYY-MM-DD`; `time` is 24-hour `HH:MM` (optional).
