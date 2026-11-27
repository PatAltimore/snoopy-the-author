# Snoopy the Author

A line from Snoopy's novel (or a miscellaneous Snoopy comment) every day.

- **Site** (GitHub Pages): `index.html` shows today's line with a link to the strip.
- **Notification**: a scheduled GitHub Action sends the line to [ntfy.sh](https://ntfy.sh). Tapping the notification opens the site; the "See the strip" button opens GoComics.
- No backend. Both the page and the Action call `pick.js`, which chooses the line from the UTC date, so they always agree.

## Setup

1. Push this folder to a GitHub repo.
2. **Pages**: Settings -> Pages -> deploy from branch `main`, folder `/ (root)`.
3. **Topic**: pick a long random topic name (anyone who knows it can read or post to it), e.g. `snoopy-author-7f3k9q2x`. Add it as a repo secret: Settings -> Secrets and variables -> Actions -> `NTFY_TOPIC`.
4. **Phone**: install the ntfy app (iOS/Android) and subscribe to that topic.
5. Test: Actions tab -> "Daily Snoopy notification" -> Run workflow.

Change the send time in `.github/workflows/daily.yml` (cron is UTC; GitHub can run it late).

## Local checks

```powershell
$env:DRY_RUN="true"; node scripts/notify.mjs     # print today's payload
npx serve .                                      # preview the site
```

## Adding strip links

Each entry in `lines.json` has `"strip_date": null`. Set it to `"YYYY-MM-DD"` for the strip the line came from and both the page and the notification button link to `gocomics.com/peanuts/YYYY/MM/DD`. Entries left `null` link to the Peanuts landing page.

Peanuts is (c) Peanuts Worldwide; this project links to strips and does not reproduce them.
