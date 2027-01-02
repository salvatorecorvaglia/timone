# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Update Electron to `45.8.3` and refresh Kubernetes dependencies.
- Update `glob` to `15.0.21`, `minimatch` to `11.0.33`, and Go dependencies,
  including `go-yaml` `0.2.0` and `swag` `0.32.0`.
- Update pnpm to `12.31.0` and Biome to `2.6.12`.
- Configure Dependabot cooldowns, grouped minor and patch updates, and scoped
  commit messages.

## [1.4.1] - 2026-12-23

### Added

- Suggest downloads on the website based on the visitor’s operating system
  and CPU architecture.
- Add a GitHub Pages site with a walkthrough of how to investigate a failing
  Kubernetes workload.

### Changed

- Require Node.js `24.15.0` or later for the web and desktop packages.
- Remove unused indirect Go dependencies.
- Deploy the GitHub Pages site from `site/` with GitHub Actions.
- Update Go, desktop, and web dependencies, including Kubernetes client
  libraries `0.38.0`, Electron `45.8.1`, Playwright `1.66.0`, Lucide `1.94.0`,
  Vite `8.4.4`, and Biome `2.6.11`.
- Move the Biome configuration to the repository root, extend formatting and
  linting to desktop, scripts, and tests, and add weekly Dependabot checks for
  `desktop/compat/glob`.
- Expand `.dockerignore` to keep local secrets, runtime state, VCS history,
  caches, build and desktop artifacts, and development tooling out of container
  build contexts, and update `.gitignore` for local runtime state and agent
  tooling directories.
- Rename the Docker Compose file to `compose.yaml`.

## [1.4.0] - 2026-12-11

### Changed

- Reduce first-page inventory allocations by keeping only the results needed for the requested page. Preserve full match counts and stable sort order.
- Refresh the issue count every two minutes outside the Overview page. Overview continues to refresh on live updates.
- Keep the last successful inventory or overview visible when a background refresh fails. Show its timestamp and offer a retry.
- Improve keyboard navigation and screen reader labels for resource tabs.
- Update the Go MCP SDK to `1.9.1` and Kubernetes client libraries to `0.37.4`.
- Update Electron to `45.7.0`, Playwright to `1.65.2`, Lucide to `1.89.0`, Vite to `8.4.2`, and Biome and its schema to `2.6.10`.

### Fixed

- Apply the configured namespace ceiling to Namespace inventory and direct resource reads. Correct conflicting namespace filters in shared URLs.
- Recover when a refresh leaves the current page empty, and keep pagination controls within supported limits.
- Prevent a desktop reconnect from applying an authenticated session after its backend has been replaced.
- Release live-update subscriptions when a response cannot be flushed, and keep informer memory accounting correct when a resource is deleted and recreated under the same name.
- Reduce lock contention between archive reads and retention maintenance.

### Security

- Require a verified Developer ID build for automatic macOS updates. Ad-hoc builds direct users to GitHub for manual updates.
- Update desktop packaging dependencies to cross-spawn `7.1.1` and glob `14.0.6`. Require dependency security checks for releases.

## [1.3.2] - 2026-12-03

### Changed

- Update pnpm, Electron, TanStack Query, React Flow, Vite, and Vitest with V8 coverage. Update React Router to `7.18.7`, Lucide to `1.85.0`, and Recharts to `3.11.3`.
- Update the desktop compatibility package to minimatch `11.0.10`.
- Update the Go MCP SDK to `1.9.0` and Kubernetes client libraries to `0.37.3`, and refresh the Kubernetes OpenAPI dependency.
- Update the Go toolchain to `1.27.4`. Install Chromium and its system dependencies directly on the browser CI runner, and bound the Linux desktop dependency installation to five minutes.

## [1.3.1] - 2026-11-23

### Added

- Native AMD64 and ARM64 container build and runtime checks in CI.
- Docker Hub publication of tested images with version and latest multi-platform tags.
- Container installation and release credential setup instructions.

### Changed

- Update React Flow to `13.0.2` and axe-core to `4.14.1`; refresh the desktop minimatch compatibility lockfile and dependency overrides.
- Refresh indirect Go dependencies, including Kubernetes OpenAPI support, `golang.org/x/net` `0.63.0`, and `golang.org/x` modules.
- Update Electron to `45.3.4` and align desktop and web Playwright dependencies at `1.65.1`.
- Refresh frontend dependencies and tooling, including TanStack Query `5.108.0`, Lucide `1.75.0`, Recharts `3.11.0`, Vite `8.3.8`, jsdom `31.0.1`, Biome `2.6.8`, and Vitest with V8 coverage `5.1.1`, along with desktop compatibility dependencies and lockfiles.
- Update React Router to `7.18.6` and refresh the web lockfile.
- Update container builds and browser/security test images to Node.js `26`, the runtime base to Alpine `3.24`, and the security test Go toolchain to `1.27.3`.
- Add weekly Dependabot checks for GitHub Actions, Go, web and desktop dependencies, and container images; refresh pinned CI actions.
- Skip dependency security, concurrent investigation load, and allocation budget checks in release mode; retain these checks in regular CI. Pin release manifest tooling to PyYAML `6.0.3`.

## [1.3.0] - 2026-11-04

### Added

- HPA, PodDisruptionBudget, ResourceQuota, LimitRange, and EndpointSlice inspection with related workload and Service context.
- Resource investigations covering scheduling, rollouts, node maintenance, storage, deletion, network paths and NetworkPolicy rules, and Job and CronJob execution evidence.
- CPU and memory efficiency analysis and ConfigMap and Secret dependency inspection without exposing payloads.
- Incident investigations, workload log aggregation, and JSON and Markdown investigation exports; logs are downloaded separately.
- Container log controls for previous instances, start time, bounded tails, text filtering, downloads, and optional live refresh.
- Resource snapshots with local file comparison, saved views, resource favorites, and focused topology investigations.
- Optional persistent observation history with configurable retention, disk budget, and sampling interval.
- Administrator-configured HTTPS runbook links for diagnostic issues.
- Required disposable Kubernetes acceptance checks in CI, with real restricted-access fixtures reused by browser tests.
- Browser overview performance checks, concurrent overview allocation benchmarks, desktop failure-path coverage, and macOS update and rollback integration tests.

### Changed

- Update `golang.org/x/net` to `v0.62.0`.
- Always use ad-hoc macOS desktop signing and disable notarization in the desktop builder.
- Refresh the application logo, README and contribution guide.
- Require Go 1.27.3 and align the container build toolchain with the module.
- Update electron-builder to 26.18.0 and use minimatch 11.0.1 with a compatibility adapter for legacy desktop packaging callers.
- Share workload log controls, investigation time-window handling, download helpers, and resource-tab capability rules across investigation views.

### Fixed

- Reject malformed query encoding, unsupported or duplicate query parameters, and invalid boolean sort directions in resource queries.
- Count individual Kubernetes resource reads toward the sanitized response-byte budget.
- Recover from backend exits during desktop connection setup and return to the connection screen after unexpected backend shutdowns.
- Fail stalled macOS update downloads after 30 seconds and cap total download time at 15 minutes, cleaning up download timers on completion or failure.
- Keep snapshot resource selections synchronized with URL and namespace changes, ignore stale file imports, and reuse snapshot comparisons until their inputs change.
- Use a keyboard-accessible workspace-switching dialog with focus management and theme-aware colors for incident history charts.

## [1.2.0] - 2026-10-27

### Added

- Desktop auto-updates from GitHub release feeds with SHA-512 verification, including in-place updates for unsigned macOS builds and package-manager guidance for Scoop and deb installs.
- Application update controls in desktop Settings and an app-wide update banner, with manual checks, download progress, restart-to-install actions, and error recovery.
- Desktop update manifests generated and validated during packaging and included in GitHub releases.

### Changed

- Reuse successful release quality checks when packaging desktop installers, while retaining installer tests.
- Update Biome to 2.6.3.

## [1.1.0] - 2026-10-24

### Added

- Keyboard-accessible horizontal scrolling for operational tables, with visible focus indicators and improved navigation semantics.
- CI checks for Go vulnerabilities, frontend and desktop dependency advisories, and benchmark allocation budgets.

### Changed

- Reorganized the README around source builds, cluster access, deployment, configuration, and development workflows.
- Precompress embedded JavaScript and CSS assets and prepare asset bytes and ETags once, sharing them across workspace replacements.
- Share API query results for 30 seconds while retaining immediate refreshes on live invalidation, reducing duplicate requests between the application shell and feature views.
- Reduce allocations in diagnostics, application ownership traversal, and topology label matching.
- Split application navigation, global search, workspace routes, and topology graph construction into dedicated components and modules.
- Consolidate workspace API response contracts and bound URL pagination parameters across resource lists and the timeline.
- Refresh frontend dependencies, pin CI and release actions to immutable commits, and publish releases only after all assets have been uploaded.

### Removed

- Container image publication to GHCR, Helm chart distribution, and their dedicated workflows and tests.

### Fixed

- Retry desktop packaging up to three times when macOS cannot detach a temporary DMG volume because the device is busy; other packaging failures still fail immediately.
- Synchronize workspace changes across API consumers, global search, and live updates, discarding stale responses and avoiding duplicate stream teardown.
- Fall back to the summary tab and remove invalid resource-detail tab parameters from the URL.
- Display warning and unknown health states correctly in the topology minimap and mark unresolved routing references as critical.
- Accept maximum-length authentication tokens in files with CRLF line endings while continuing to reject oversized input.

## [1.0.0] - 2026-10-22

### Added

- First implementation of Timone.
