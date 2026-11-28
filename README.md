# Snoopy the Author

A line from Snoopy's novel (or a miscellaneous Snoopy comment) every day.

- **Site** (GitHub Pages): `index.html` shows today's line, the strip's date, and a free link to the original when one exists.
- **Notification**: a scheduled GitHub Action sends the line to [ntfy.sh](https://ntfy.sh). Tapping the notification opens the site; when a museum record exists, a "See the original" button opens it.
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

Only free sources are used.

- `strip_date` (`"YYYY-MM-DD"` or `null`): shown as "Peanuts · Nov 16, 1969". With the date you can find the strip in *The Complete Peanuts* (one volume per two years, often at public libraries).
- `date_source` (optional): where the date came from, so it can be rechecked. Only add a date when a source ties that line to that day.
- `museum_url` (optional): a record in the [Schulz Museum digital collection](https://schulzmuseum.pastperfectonline.com/). Search it by keyword; each record shows the publication date and the original art. When set, the page and the notification link to it. The museum holds about 8,000 of the ~17,900 strips, so many lines will not have one.

GoComics links are not used because its archive beyond the last couple of weeks is paid.

When a line has a `strip_date`, the page also names the *Complete Peanuts* volume that contains it (Vol. 1 = 1950–1952, then two years per volume up to Vol. 25 = 1999–2000) and links to free library routes: Hoopla's e-books (Vols. 1–8, 1950–1966) and a WorldCat search to find the volume at a nearby library.

Lines from the 1971 collection *Snoopy and "It Was a Dark and Stormy Night"* link to their page in the [Internet Archive copy](https://archive.org/details/snoopyitwasdarks00schu), free to borrow:

- `book_page`: the viewer page index, e.g. `"n20"`.
- `book_q` (optional): a word whose *first* search match in the book is that page. Without borrowing, Internet Archive ignores the page in the URL but opens the first search match as a preview, so this is what makes the link land on the right strip. Line 1 has none (every word matches the cover first), so it opens the book.
- The novel lines 11-14, 16 and 17 point to the "A Novel by Snoopy" section near the back, where the whole novel is reprinted.

Add `?id=N` to the site URL to preview a specific line, e.g. `?id=31`.

Unofficial fan project, not affiliated with, endorsed by, or associated with Peanuts Worldwide LLC or the Schulz family. Peanuts and all related characters are (c) and (TM) Peanuts Worldwide LLC. This project quotes short lines, links to strips, and does not reproduce strip art; its illustration is original.
