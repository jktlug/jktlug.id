# JKTLUG Astro site

This directory builds the static site. The local NGINX preview uses the same legacy redirect map as the Docker NGINX image.

## Run locally

### Development server

Make sure Node 24 LTS and npm are on your `PATH`. From `astro-preview/`, install dependencies and start the Astro dev server:

```sh
cd astro-preview
npm ci
npm run dev
```

Open the [English homepage](http://127.0.0.1:4321/) or the [Indonesian homepage](http://127.0.0.1:4321/id/). The browser reloads automatically as you edit Markdown, templates, or styles. Press `Ctrl+C` to stop.

### Static build with NGINX

Make sure Node 24 LTS, npm, and NGINX are on your `PATH`. From the repository root, run:

```sh
cd astro-preview
npm ci
npm run build
mkdir -p .nginx
nginx -p "$PWD/" -c nginx.conf -g 'daemon off;'
```

Open the [English homepage](http://127.0.0.1:18080/) or the [Indonesian homepage](http://127.0.0.1:18080/id/). NGINX serves `dist/` directly. Node is only needed for the build.

With NGINX running, open a second terminal at the repository root and run the HTTP checks:

```sh
python3 astro-preview/verify.py
```

After editing the content or styles, run `npm run build` from `astro-preview/` and refresh the browser. To stop the preview, press `Ctrl+C` in the NGINX terminal. If you started NGINX in the background, run `nginx -p "$PWD/" -c nginx.conf -s quit` from `astro-preview/`.

## Content and compatibility

Meetup Markdown lives in `src/content/meetups/`, with one URL-safe folder per event. The `en.md` front matter supplies the venue, registration URL, and ISO 8601 start and end times. The paired `id.md` supplies the Indonesian title and body, with an optional localized venue. Astro selects the next scheduled meetup by start time and adds finished events to the archive by end time. Rebuild after schedule changes or when an event ends. `SOURCE_DATE_EPOCH` can pin the build clock for a reproducible check.

Add past-meetup photos or videos to that event's `media/` subfolder using `.avif`, `.jpeg`, `.jpg`, `.png`, `.webp`, `.mp4`, or `.webm` files. Event pages show media in a responsive gallery (videos above photos, one column on mobile), formatting filenames into readable captions by default or using optional localized `mediaCaptions` from `en.md` / `id.md` front matter. Events without media do not show an empty gallery.

The migrated Markdown and bundled logo come from commit `1d742e0` on `main`. Pages link to their wiki sources and the repository's CC BY 4.0 license. The November meetup uses the venue wording from its source wiki page. `docroot/data/events.json` uses “GSIH Spooke 002 (Markas Indonesia), Jakarta Pusat,” and Luma lists the district publicly.

## Legacy URL inventory

[`nginx-legacy.map`](../nginx-legacy.map) inventories the former home URLs and every generated wiki page from `wiki/`, including `.id.html` and extensionless variants. It also covers `/wiki`, `/wiki/index.html`, the `Current_Meeting` redirects, and the generated `Category:Meetings` listing. The category redirects to the complete meetup archive. Literal and percent-encoded colons work over NGINX while `dist/` uses colon-free names. Legacy section anchors are carried over with their content.

The build copies `/images/jktlug-logo.png`, `/images/jktlug.png`, `/css/common.css`, `/css/jktlug.css`, `/js/events.js`, and `/data/events.json` verbatim from `docroot/`. `Special:Listusers` and `Category:Articles` had no generated pages and continue to return 404. The migration preserves their references as text.

`verify.py` checks that every inventoried URL redirects directly to its intended page, every destination serves static HTML, and all legacy asset bytes match.
