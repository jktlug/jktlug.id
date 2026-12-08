# Tekton build

`build-site.yaml` defines the `jktlug-build-site` Task. Bind its `source` workspace to a writable checkout of this repository. The Task installs the locked npm dependencies, builds the site with Node.js 24, and checks every legacy route through NGINX. It writes `astro-preview/dist/` to the workspace and exposes that path as the `artifact-path` result. [Tekton Task workspaces and results](https://tekton.dev/docs/pipelines/tasks/)

Place the Task after your checkout step in the Pipeline. For a standalone TaskRun, bind `source` to a persistent volume claim that already contains the checkout. [Tekton TaskRun workspace bindings](https://tekton.dev/docs/pipelines/taskruns/#specifying-workspaces)

Point your image build task at the same workspace, with the repository root as its context and `Dockerfile.runtime` as its Dockerfile. The resulting image serves the static files and legacy redirects through NGINX on port 8080. Configure registry publishing and the k3s rollout in your release pipeline.
