# Current JKTLUG Development Workflow

Astro builds the English and Indonesian site into `astro-preview/dist/`.
NGINX serves the static files and redirects existing wiki
URLs using [`nginx-legacy.map`](../nginx-legacy.map).

## Local development

Use Node.js 24 and npm to run the Astro development server from the repository
root:

```sh
npm ci --prefix astro-preview
npm run dev --prefix astro-preview
```

Alternatively, run the development server in Docker with Compose Watch:

```sh
docker compose up --build --watch jktlug-dev
```

Compose syncs Astro source, configuration, and legacy assets as they change,
and rebuilds the image when `Dockerfile` or npm dependency files change.
Open [http://127.0.0.1:4321/](http://127.0.0.1:4321/) (English) or
[http://127.0.0.1:4321/id/](http://127.0.0.1:4321/id/) (Indonesian).

## Meetup content

Each meetup has an `en.md` and an `id.md` in its own folder under
`astro-preview/src/content/meetups/`. The English front matter holds the
start and end times, with time zone offsets, and the venue. Optional
`venueUrl` and `registration` fields link to a venue map or RSVP page when
available. Astro selects the next meetup and archives finished events at
build time, so rebuild the site whenever the schedule changes or an event
ends.

## Build and verification

Use Node.js 24 and npm. Run the build and artifact checks from the repository
root:

```sh
npm ci --prefix astro-preview
npm run build --prefix astro-preview
python3 astro-preview/verify.py --artifact-only
```

For HTTP checks, run the local NGINX preview (or the Docker container) and
the verifier. The checks cover legacy redirects, their destinations, and the
preserved assets.
[NGINX preview and verification instructions](../astro-preview/README.md#run-locally)

## Deployment

The site no longer uses Kubernetes/k3s, Tekton, GitOps, or a private
container registry. Deployments use Docker with NGINX or the versioned static
release archives built by GitHub Actions:

- **Docker**: The multi-stage [`Dockerfile`](../Dockerfile) builds the static
  site with Node.js 24 and serves it via NGINX on port `8080` as `www-data`
  with [`nginx-legacy.map`](../nginx-legacy.map). Pull and start the prebuilt
  GHCR image with `docker compose pull && docker compose up -d`, or build
  locally with `docker compose up -d --build` (see
  [Deployment](../README.md#deployment) in the root README).
- **GitHub Actions**: The [build workflow](../.github/workflows/build-static.yaml)
  builds the Docker image, verifies it over HTTP with `verify.py`, and
  packages `jktlug-site.tar.gz` with `jktlug-site.sha256`. On pushes to
  `main`, it publishes the container image to
  `ghcr.io/jktlug/jktlug.id` (`latest` and commit SHA tags) and creates a
  versioned GitHub Release tagged `site-<commit-sha>`.
