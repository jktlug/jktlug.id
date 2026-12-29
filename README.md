JKTLUG.id: Jakarta Linux Users Group Website
=============================================

This is the website for the [Jakarta Linux Users Group](https://jktlug.id).
Astro builds the static site, and NGINX serves it with legacy wiki redirects.

This repository was originally forked from the [Tokyo Linux Users Group](https://tlug.jp) website and is being migrated for Jakarta/Indonesia use.

Current design: https://design.penpot.app/?screen=viewer&file-id=42288968-6e5e-808d-8008-f70b0efa03cb&page-id=a9dfceca-5c35-8041-8008-a5e42ed328a2&section=interactions&index=0&share-id=4be159f9-a5ea-4fba-8d00-22888890a17b

## Local development

### With Node.js (recommended)

Requires Node.js 24 and npm. From the repository root:

```sh
npm ci --prefix astro-preview
npm run dev --prefix astro-preview
```

If a previous server exited unexpectedly and left a lock file, pass `-- --ignore-lock`:

```sh
npm run dev --prefix astro-preview -- --ignore-lock
```

### With Docker Compose Watch

If you prefer not to install Node.js locally, start the Astro development server in Docker from the repository root:

```sh
docker compose up --build --watch jktlug-dev
```

Open [http://127.0.0.1:4321/](http://127.0.0.1:4321/) (English) or [http://127.0.0.1:4321/id/](http://127.0.0.1:4321/id/) (Indonesian). The browser refreshes as you edit event Markdown, templates, and styles. Press `Ctrl+C` to stop the development server.

## Building

Use Node.js 24 and npm to build from the repository root.

```sh
npm ci --prefix astro-preview
npm run build --prefix astro-preview
python3 astro-preview/verify.py --artifact-only
```

The build writes to `astro-preview/dist/`. See the [local NGINX instructions](astro-preview/README.md) to preview the static build locally with NGINX, or see [Deployment](#deployment) to build and run it in Docker.

## Deployment

### With Docker Compose (recommended)

The multi-stage [Dockerfile](Dockerfile) builds the Astro site with Node.js 24 and serves the static output with NGINX and [`nginx-legacy.map`](nginx-legacy.map) as a non-root user (`www-data`, UID/GID `33`) on container port `8080`.

On a server, pull and start the prebuilt image from GitHub Container Registry (`ghcr.io/jktlug/jktlug.id:latest`):

```sh
docker compose pull
docker compose up -d
```

Or build and start locally from source:

```sh
docker compose up -d --build
```

This starts the `jktlug` service (`jktlug-website`) with `restart: unless-stopped` and publishes port `80` on the host (`80:8080`). The `jktlug-dev` service uses the `dev` profile and is not started by default.

- **Behind a reverse proxy or TLS terminator**: change the `ports` mapping in [docker-compose.yml](docker-compose.yml) (for example, `127.0.0.1:8080:8080`) and proxy traffic to it.
- **Updating the site**: pull the latest image and recreate the container (or `git pull && docker compose up -d --build` if building on the host). Because Astro classifies upcoming and past meetups at build time, rebuild or re-pull after content updates or once a scheduled meetup ends:

  ```sh
  docker compose pull && docker compose up -d
  ```

- **Logs and stopping**:

  ```sh
  docker compose logs -f jktlug
  docker compose down
  ```

### With Docker CLI

To run the prebuilt GHCR image directly without Docker Compose:

```sh
docker pull ghcr.io/jktlug/jktlug.id:latest
docker run -d \
  --name jktlug-website \
  --restart unless-stopped \
  -p 80:8080 \
  ghcr.io/jktlug/jktlug.id:latest
```

Or build locally first with `docker build -t jktlug-website .` and run `jktlug-website`. Replace `-p 80:8080` with `-p 127.0.0.1:8080:8080` if port `80` is already in use or handled by a reverse proxy.

### Verifying the deployment

Run the HTTP verification script against the running container to check bilingual routes, legacy assets, and 301 wiki redirects (requires a local build in `astro-preview/dist/` to compare legacy asset bytes):

```sh
python3 astro-preview/verify.py http://127.0.0.1:80
```

Adjust the URL if you mapped a different host port.

### CI/CD and release artifacts (GitHub Actions)

The [GitHub Actions workflow](.github/workflows/build-static.yaml) runs on pull requests to `dev` and `main` as well as pushes to `main`. It builds [Dockerfile](Dockerfile) and verifies the running NGINX container with [`astro-preview/verify.py`](astro-preview/verify.py). On pushes to `main`, it publishes:

- A container image to GitHub Container Registry (`ghcr.io/jktlug/jktlug.id:latest`, `:sha-<short>`, and `:<commit-sha>`)
- A versioned GitHub Release (`site-<commit-sha>`) with `jktlug-site.tar.gz` and `jktlug-site.sha256`

## Project Structure

- `astro-preview/` — Astro templates, bilingual Markdown, and the build and verification commands
- `Dockerfile` — Multi-stage image that builds the Astro site and serves it with NGINX
- `docker-compose.yml` — Production (`jktlug`) and development watch (`jktlug-dev`) container definitions
- `nginx.conf` — Production NGINX site configuration for the Docker image
- `nginx-legacy.map` — Inventory and redirects for public wiki URLs, language variants, categories, and templates
- `.github/workflows/` — GitHub Actions workflow that builds and publishes versioned static site releases
- `docroot/` — Source for legacy media, CSS, JavaScript, and event data served at their original URLs
- `wiki/` — Original MediaWiki sources for attribution and legacy route verification

## Documentation

- [Current development workflow](doc/development-log.md)
