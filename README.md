# Snoopy the Author

A line from Snoopy's novel (or a miscellaneous Snoopy comment) every day.

- **Site** (GitHub Pages): `index.html` shows today's line, the strip's date, and a free link to the original when one exists.
- **Notifications**: browser Web Push. The page's "Turn on daily notifications" button subscribes the browser (on iPhone, after Add to Home Screen). A small Cloudflare Worker (`worker/`) stores the subscriptions and sends the day's line at 8 AM Pacific on a Cloudflare cron. Tapping the notification opens the site.
- Lines run in the order of `lines.json`, one a day, and the page's Previous/Next buttons follow the same order. The novel lines keep their story order. Snoopy's musings sit between them (at most one between two novel lines), so he seems to muse while he writes. The musings about finishing the book come after "THE END" (line 17), in order: mailing the manuscript (34), waiting on the publisher (26, 35), the reviewer (36), then the autograph parties (37–39). The positions were picked once with a seeded shuffle, so they don't change from day to day. A new line goes wherever it should appear; its `id` only needs to be unique.
- The page, the worker, and `pick.js` choose the line from the UTC date, so they always agree. The worker reads `lines.json` from the live site, so editing lines needs no worker redeploy.

## Setup

1. Push this folder to a GitHub repo. **Pages**: Settings -> Pages -> deploy from branch `main`, folder `/ (root)`.
2. Deploy the worker (free Cloudflare account):

   ```powershell
   cd worker
   npm install
   npx wrangler login
   npx wrangler kv namespace create SUBS        # put the printed id in wrangler.toml
   npx wrangler secret put VAPID_PRIVATE_JWK    # paste the private key JSON (see below)
   npx wrangler deploy                          # prints https://snoopy-the-author.<you>.workers.dev
   ```

3. In `index.html`, set `PUSH_API` to the worker URL and `VAPID_PUBLIC_KEY` to the matching public key.

**VAPID keys** identify this site to the browsers' push services. Make a pair with
`node --input-type=module -e "const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']);console.log(JSON.stringify(await crypto.subtle.exportKey('jwk',k.privateKey)))"`.
The JSON is the private key (keep it secret: only in the worker secret and `worker/.dev.vars`). The public key is printed by
`node --input-type=module -e "import('./worker/src/webpush.js').then(m=>console.log(m.vapidPublicKey(JSON.parse(process.argv[1]))))" '<jwk json>'`.

The free Workers plan allows about 50 outgoing requests per run, so one cron run can notify roughly 45 subscribers.

## Local checks

```powershell
python -m http.server 8123                       # site at http://localhost:8123 (uses the local worker)
cd worker; npx wrangler dev --test-scheduled     # worker at http://localhost:8787; needs worker/.dev.vars
curl "http://localhost:8787/__scheduled?cron=3+16+*+*+*"   # run the daily send now (set ALWAYS_SEND=true in .dev.vars)
```

## Adding strip links

Only free sources are used.

- `strip_date` (`"YYYY-MM-DD"` or `null`): shown as "Peanuts · Nov 16, 1969". With the date you can find the strip in *The Complete Peanuts* (one volume per two years, often at public libraries).
- `date_source` (optional): where the date came from, so it can be rechecked. Only add a date when a source ties that line to that day.
- `museum_url` (optional): a record in the [Schulz Museum digital collection](https://schulzmuseum.pastperfectonline.com/). Search it by keyword; each record shows the publication date and the original art. When set, the page links to it. The museum holds about 8,000 of the ~17,900 strips, so many lines will not have one. Record descriptions quote each strip's dialogue, so a phrase search finds a line if the museum has its strip. A Dec 2026 search found no record for lines 12–17, 26–30, 33, 34 or 36–39.

GoComics links are not used because its archive beyond the last couple of weeks is paid.

When a line has a `strip_date`, the page also names the *Complete Peanuts* volume that contains it (Vol. 1 = 1950–1952, then two years per volume up to Vol. 25 = 1999–2000) and links to free library routes: Hoopla's e-books (Vols. 1–8, 1950–1966) and a WorldCat search to find the volume at a nearby library.

- Hoopla links use `https://www.hoopladigital.com/title/<id>`. Hoopla's iOS app claims `/title/` addresses, so on an iPhone or iPad with the app installed the link opens the app, where comics can be read; Safari can't play Hoopla comics ("This title is not playable from this browser"). Other browsers are redirected to the title's web page.
- `cp_page` (optional): the printed page number of the strip in its *Complete Peanuts* volume. The page shows it next to the volume and on the Hoopla button. Hoopla's viewer can't be linked to a page, so the button opens the volume's Hoopla page and readers go to that page. Vol. 8's index lists "It was a dark and stormy night" only on pages 84–85 (July 12–17, 1965), so line 1 is the only line with a Hoopla strip; later novel strips are in Vols. 9+, which Hoopla doesn't carry.
- `es_page` (optional): the printed page of a Sunday strip in Fantagraphics' *Peanuts Every Sunday* (1952–1955, then five years per volume up to 1996–2000). Hoopla carries every volume, so this reaches Sunday strips from any year. The page names the volume and page and links its Hoopla page. Three novel Sundays are in *Peanuts Every Sunday 1966–1970*: Nov 16, 1969 (p. 214; lines 2–5, 31), Nov 30, 1969 (p. 216; lines 6, 7, 32) and Apr 5, 1970 (p. 234; lines 8–11). The novel's lines recur in later strips, so a line's `strip_date` is the earliest strip found with it. The whole 1966–1970 volume was checked: the only other novel Sunday is Jul 13, 1969 (p. 196), which has just line 1's opening (dated 1965 already). No 1966–1970 Sunday was found for lines 12–17 or the other musings (the check was by thumbnail, looking for Snoopy at his typewriter), so they most likely come from weekday strips. The "A Love Story" lines (18–22) are the May 27, 1973 Sunday, p. 137 of *Peanuts Every Sunday 1971–1975*.

Lines from the 1971 collection *Snoopy and "It Was a Dark and Stormy Night"* link to their page in the [Internet Archive copy](https://archive.org/details/snoopyitwasdarks00schu), free to borrow:

- `book_page`: the viewer page index, e.g. `"n20"`.
- `book_q` (optional): a word whose *first* search match in the book is that page. Without borrowing, Internet Archive ignores the page in the URL but opens the first search match as a preview, so this is what makes the link land on the right strip. Line 1 has none (every word matches the cover first), so it opens the book.
- The novel lines 11-14, 16 and 17 point to the "A Novel by Snoopy" section near the back, where the whole novel is reprinted.

Add `?id=N` to the site URL to preview a specific line, e.g. `?id=31`.

Unofficial fan project, not affiliated with, endorsed by, or associated with Peanuts Worldwide LLC or the Schulz family. Peanuts and all related characters are (c) and (TM) Peanuts Worldwide LLC. This project quotes short lines, links to strips, and does not reproduce strip art; its illustration is original.

## Icons

`python tools/make_icons.py` redraws the four icon PNGs (needs Pillow). The first run downloads the Patrick Hand font into `tools/.fonts/`, which isn't committed.
