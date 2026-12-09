# Current JKTLUG Development Workflow

Astro builds the English and Indonesian site into `astro-preview/dist/`.
NGINX serves the static files on port 8080 in k3s and redirects existing wiki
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

The branch-aware Tekton configuration on `main` responds to pushes that
change site or build files on `dev` or `main`. Tekton builds the pushed
revision, verifies it through NGINX, and publishes the image built with
`Dockerfile.runtime` to the private registry. The pipeline updates the image
digest in the matching Kustomize overlay if the branch still points to the
built revision. Digest-only changes fall outside the build trigger.

Argo CD automatically syncs each overlay to its k3s namespace.

| Environment | Branch | Overlay | Namespace |
| --- | --- | --- | --- |
| Development | `dev` | `gitops/overlays/dev` | `jktlug-dev` |
| Production | `main` | `gitops/overlays/prod` | `jktlug` |
