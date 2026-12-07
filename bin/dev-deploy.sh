#!/usr/bin/env bash
# Local dev loop: rebuild the site image, load it into k3s, roll out the dev deployment.
#
# Usage:
#   bin/dev-deploy.sh             # rebuild site, image, import, roll out
#   bin/dev-deploy.sh --skip-site # reuse astro-preview/dist/
#
# Requires: Node.js, npm, docker, kubectl, and sudo for `k3s ctr images import`.
set -euo pipefail

cd "$(dirname "$0")/.."

IMAGE="docker.io/library/jktlug-website:dev"
NAMESPACE="jktlug-dev"

if [[ "${1:-}" != "--skip-site" ]]; then
    if ! command -v npm >/dev/null 2>&1; then
        echo "Install Node.js 24 and npm, or pass --skip-site to reuse astro-preview/dist/." >&2
        exit 1
    fi
    echo "==> Building site (astro-preview/dist/)"
    npm ci --prefix astro-preview
    npm run build --prefix astro-preview
fi

echo "==> Building image $IMAGE"
docker build -f Dockerfile.runtime -t "$IMAGE" .

echo "==> Importing image into k3s containerd (may prompt for sudo password)"
# Resolve the full path: sudo's secure_path may not include /usr/local/bin
K3S_BIN="$(command -v k3s || echo /usr/local/bin/k3s)"
docker save "$IMAGE" | sudo "$K3S_BIN" ctr images import -

echo "==> Applying k3s/dev manifests"
kubectl apply -f k3s/dev/

echo "==> Rolling out"
kubectl rollout restart deployment/jktlug-website -n "$NAMESPACE"
kubectl rollout status deployment/jktlug-website -n "$NAMESPACE"

TRAEFIK_IP="$(kubectl get svc traefik -n kube-system \
    -o jsonpath='{.status.loadBalancer.ingress[0].ip}' 2>/dev/null || true)"

cat <<EOF

==> Done. The dev site is exposed via k3s Klipper LB:

    http://localhost:8080        (always on, no port-forward needed)

    # Alternative: ingress via Traefik — add to /etc/hosts:
    ${TRAEFIK_IP:-<traefik-ip>}  jktlug.local
    # then open http://jktlug.local
EOF
