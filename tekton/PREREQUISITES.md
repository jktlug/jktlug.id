# JKTLUG CI/CD infrastructure prerequisites

## Kubernetes nodes

- Debian: workload=production
- openSUSE: workload=ci
- CI worker taint: dedicated=ci:NoSchedule

## Storage

- StorageClass: local-path
- Pipeline workspace: 4Gi
- Access mode: ReadWriteOnce

## Service accounts

Namespace: ci

- jktlug-build
- buildkit
- jktlug-gitops

## Required secrets

Namespace: ci

- registry-push-credentials
- jktlug-github-write

Namespace: jktlug-dev

- registry-credentials

Secret values must never be committed to Git.

## BuildKit security prerequisites

- Kubernetes user namespaces enabled
- hostUsers: false
- Rootless BuildKit
- UID/GID: 1000
- SELinux type: container_userns_t
- SELinux level: s0:c101,c987
- Custom seccomp profile: profiles/buildkit-v3.json
- Native snapshotter

## Delivery

- Argo CD application: jktlug-dev
- GitOps path: gitops/overlays/dev
- Automatic synchronization enabled
- Self-healing enabled
- Automatic pruning disabled

## Pipeline execution

Use kubectl create with the PipelineRun template.
Replace the revision parameter with the intended source commit.

Review generated deployment pull requests before merging.
