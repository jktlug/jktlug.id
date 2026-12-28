# Current JKTLUG Development Workflow

Astro builds the English and Indonesian site into `astro-preview/dist/`.
NGINX serves the static files and redirects existing wiki
URLs using [`nginx-legacy.map`](../nginx-legacy.map).

## Local development

The local `dev` checkout includes an Astro development server with Docker
Compose Watch. From the repository root, run:

```sh
docker compose up --build --watch jktlug-dev
```

Compose syncs Astro source, configuration, and legacy assets as they change.
It rebuilds the image when the Dockerfile or npm dependency files change.
Open the [local development site](http://127.0.0.1:4321/).

## Meetup content

Each meetup has an `en.md` and an `id.md` in its own folder under
`astro-preview/src/content/meetups/`. The English front matter holds the
start and end times, with time zone offsets, and the venue. Astro selects the
next meetup and archives finished events at build time. Rebuild the site to
refresh those listings as the schedule changes.

The local `dev` checkout includes both December Coffee Social pages. It also
supports optional `venueUrl` and `registration` fields. The Coffee Social
links to the venue map and has no registration link. The header uses the dark
JKTLUG logo when dark mode is active.

## Build and verification

Use Node.js 24 and npm. Run the build and artifact checks from the repository
root:

```sh
npm ci --prefix astro-preview
npm run build --prefix astro-preview
python3 astro-preview/verify.py --artifact-only
```

For HTTP checks, run the local NGINX preview and the verifier. The checks
cover legacy redirects, their destinations, and the preserved assets.
[NGINX preview and verification instructions](../astro-preview/README.md#run-locally)

## Deployment

The [GitHub Actions workflow](../.github/workflows/build-static.yaml) builds
the Astro static site into `astro-preview/dist/`, packages it as
`jktlug-site.tar.gz` with `jktlug-site.sha256`, and uploads the build
artifact. On pushes to `main`, the `publish` job verifies the checksum and
creates a versioned GitHub Release tagged `site-<commit-sha>`.
