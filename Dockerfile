# Build the static site. The runtime stage serves only the compiled files.
FROM node:24-bookworm-slim AS builder

ENV ASTRO_TELEMETRY_DISABLED=1
WORKDIR /build/astro-preview

COPY astro-preview/package.json astro-preview/package-lock.json ./
RUN npm ci

COPY astro-preview/astro.config.mjs ./
COPY astro-preview/src/ ./src/
COPY docroot/ /build/docroot/
RUN npm run build

FROM debian:13

RUN apt-get update && apt-get install -y --no-install-recommends nginx \
    && rm -rf /var/lib/apt/lists/* /var/www/html/*

COPY nginx.conf /etc/nginx/sites-available/default
COPY nginx-legacy.map /etc/nginx/nginx-legacy.map
RUN ln -sf /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default \
    && mkdir -p /var/cache/nginx /var/log/nginx /run /var/lib/nginx \
    && chown -R www-data:www-data /var/cache/nginx /var/log/nginx /run /var/lib/nginx

COPY --from=builder --chown=33:33 /build/astro-preview/dist/ /var/www/html/

USER 33:33
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
