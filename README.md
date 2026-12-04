# CICD-Project

# Task 

Title - GitHub Actions: Releases and Rollback

A team ships a web application as a container. When a release goes wrong, they must be back on the previous version within minutes.

Creating a version tag (for example v1) on a commit and pushing it to the GitHub repository should create a release with release notes, build the image for that version, deploy it to staging automatically, and deploy it to production after a person approves.
Building runs on GitHub-hosted machines. Deploying runs on your self-hosted runner. Staging and production run side by side on the same machine, on different ports, by pulling the image.
Someone must be able to put any earlier version back in any environment by running a workflow by hand.
Two deployments to the same environment must never run at the same time.
A deployment only counts as successful if the application responds. A failed deployment must leave a visible record, not only a red run.
Show it working: release v1 and v2, release a v3 with a bug, then recover to v2.

Note: The self-hosted runner is your one server, for example an EC2 instance, with a GitHub self-hosted runner installed on it. Only the deploy runs there.

Ground rules:
Focus on the pipeline. The application can be tiny.
Use only one server and free resources.
Keep all code in Git, with no secrets in code or logs.
Use a public repository.
Add a short README with a flow diagram.

A minimal Node.js web app used to demonstrate a Docker + GitHub Actions CI/CD pipeline, with automated staging → production promotion and a manual rollback workflow.

## Project structure

- [app/server.js](app/server.js) - tiny HTTP server exposing `/` and `/health`, reporting its version via the `APP_VERSION` env var.
- [Dockerfile](Dockerfile) - packages the app into a `node:22-alpine` image.
- [.github/workflows/build.yml](.github/workflows/build.yml) - builds/pushes the image on a version tag, then deploys to staging and production.
- [.github/workflows/rollback.yml](.github/workflows/rollback.yml) - manually re-deploys a chosen image version to a chosen environment.

## Pipeline flow

```mermaid
flowchart TD
    A[Push tag v*] --> B[build: Login to Docker Hub]
    B --> C[docker build & push image<br/>tag: cicd-project:VERSION]
    C --> D[Create GitHub Release]
    D --> E[deploy-staging<br/>self-hosted runner]
    E --> E1[docker run webapp-staging<br/>port 8081]
    E1 --> E2{Health check<br/>:8081/health}
    E2 -- fail --> EF[Create GitHub issue:<br/>Staging deployment failed]
    E2 -- pass --> F[deploy-production<br/>self-hosted runner]
    F --> F1[docker run webapp-production<br/>port 8080]
    F1 --> F2{Health check<br/>:8080/health}
    F2 -- fail --> FF[Create GitHub issue:<br/>Production deployment failed]
    F2 -- pass --> G[Done]

    R[Manual trigger: Rollback workflow<br/>choose version + environment] --> R1[docker pull chosen version]
    R1 --> R2[docker run on staging or production]
    R2 --> R3{Health check}
    R3 -- fail --> RF[Create GitHub issue:<br/>Rollback failed]
    R3 -- pass --> RG[Done]
```

## How it works

1. **Build** ([build.yml](.github/workflows/build.yml)) triggers on any pushed tag matching `v*`. It logs into Docker Hub, builds the image for `linux/arm64`, pushes it as `cicd-project:<tag>`, and creates a GitHub Release with auto-generated notes.
2. **Deploy to staging** runs the new image as `webapp-staging` on port `8081`, then hits `/health`. A failing check opens a GitHub issue; a passing check lets the pipeline continue.
3. **Deploy to production** (only after staging succeeds) runs the same image as `webapp-production` on port `8080` and health-checks it the same way.
4. **Rollback** ([rollback.yml](.github/workflows/rollback.yml)) is a manually dispatched workflow: pick an image version and target environment, and it pulls and redeploys that version in place, with the same health check/issue-on-failure behavior.

Both staging and production deploy jobs run on a **self-hosted** runner and use a concurrency group per environment, so overlapping deploys to the same environment are queued rather than run in parallel.
