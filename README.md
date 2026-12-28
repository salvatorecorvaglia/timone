<p align="center">
  <img src="resources/timone.svg" alt="Timone logo" width="96" height="96">
</p>

<p align="center">
  <a href="https://github.com/salvatorecorvaglia/timone/releases/latest"><img src="https://img.shields.io/github/v/release/salvatorecorvaglia/timone?label=release&style=flat-square&labelColor=14161b&color=397dbf" alt="Release"></a>
  <a href="https://hub.docker.com/r/corvaglia91/timone"><img src="https://img.shields.io/docker/pulls/corvaglia91/timone?label=docker%20pulls&style=flat-square&labelColor=14161b&color=449160" alt="Docker pulls"></a>
  <a href="https://github.com/salvatorecorvaglia/timone"><img src="https://img.shields.io/github/stars/salvatorecorvaglia/timone?label=stars&logo=github&logoColor=white&style=flat-square&labelColor=14161b&color=af7928" alt="Stars"></a>
  <a href="https://github.com/salvatorecorvaglia/timone/commits/main"><img src="https://img.shields.io/github/last-commit/salvatorecorvaglia/timone?label=last%20commit&style=flat-square&labelColor=14161b&color=c3437b" alt="Last commit"></a>
  <a href="https://github.com/salvatorecorvaglia/timone/blob/main/LICENSE"><img src="https://img.shields.io/github/license/salvatorecorvaglia/timone?label=license&style=flat-square&labelColor=14161b&color=6850d8" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-x64-397dbf?style=flat-square&labelColor=14161b" alt="Windows x64">
  <img src="https://img.shields.io/badge/macOS-Apple%20Silicon%20%7C%20Intel-c3437b?style=flat-square&labelColor=14161b&logo=apple&logoColor=white" alt="macOS Apple Silicon | Intel">
  <img src="https://img.shields.io/badge/Linux-x64%20%7C%20ARM64-af7928?style=flat-square&labelColor=14161b&logo=linux&logoColor=white" alt="Linux x64 | ARM64">
  <img src="https://img.shields.io/badge/built%20with-Go%20%C2%B7%20React%20%C2%B7%20Kubernetes-6850d8?style=flat-square&labelColor=14161b" alt="Built with Go · React · Kubernetes">
</p>

# Timone

**Your control panel for Kubernetes insights and diagnostics**

**Timone** helps you investigate cluster health, understand resource relationships, and diagnose workload issues using your existing Kubernetes access. A Go backend serves an embedded React interface and connects to one selected cluster at a time.

![Timone overview](images/overview.png)

## Features ✨

- Cluster overview, resource search, namespace filters, events, and workload diagnostics.
- Resource details and topology views for exploring dependencies and networking.
- HPA, PodDisruptionBudget, ResourceQuota, LimitRange and EndpointSlice inspection, with related workload and Service context.
- Scheduling, rollout, node maintenance, storage, deletion, network policy, and batch workload investigations.
- CPU and memory efficiency analysis, configuration dependency inspection, and incident investigations.
- Resource snapshots with local file comparison, saved views, resource favorites, and focused topology.
- Optional persistent observation history and administrator-configured HTTPS runbook links.
- Container logs with previous-instance selection, start time, bounded tails, text filtering, download and optional two-second live refresh.
- JSON and Markdown investigation exports from resource details; logs are downloaded separately and excluded from investigation exports.
- Kubernetes metrics, with optional Prometheus integration for historical metrics.
- RBAC inspection and ServiceAccount permission investigations.
- Optional Helm history, explicitly enabled custom resources, and GitOps drift investigations through Argo CD or a rendered-manifest source for Flux.
- Read-only MCP tools for investigating the same cluster from a compatible AI client.
- Demo mode with simulated data and no Kubernetes credentials.

Visibility depends on the configured Kubernetes identity and its RBAC permissions. Timone does not modify cluster resources; suggested remediation commands remain actions for you to review and run separately.

## Quick Start 🚀

```sh
go mod download
pnpm --dir web install --frozen-lockfile
pnpm --dir web run build
CGO_ENABLED=0 go build -trimpath -o bin/timone ./cmd/timone
```

The binary embeds `web/dist`, so build the frontend first. The resulting executable serves both the UI and backend without a separate frontend server.

Try the simulated cluster:

```sh
TIMONE_ENV=development ./bin/timone --mode demo --no-browser
```

Open <http://127.0.0.1:8080>. Stop the application with Ctrl+C.

### Connect to your cluster

```sh
./bin/timone
```

By default, Timone uses your current kubeconfig context, listens on `127.0.0.1:8080`, and opens the UI in your browser. Select a context and namespace explicitly when needed:

```sh
./bin/timone --context production --namespace payments
```

The default namespace comes from the selected context; if it has none, Timone uses all readable namespaces. Pass `--namespace=''` to explicitly select all readable namespaces within the configured scope.

For kubeconfigs that use a credential plugin, install the provider CLI and explicitly allow trusted, non-interactive execution:

```sh
./bin/timone --allow-exec-auth
```

Use `--kubeconfig` for another kubeconfig path or an OS-separated path list, `--no-browser` to suppress browser launch, and `--help` for all CLI options. Explicit flags override environment variables. To invoke the application as `kubectl timone`, place a copy named `kubectl-timone` on your `PATH`.

## Docker Hub

Stable releases publish `corvaglia91/timone:<version>` and `:latest` for Linux
AMD64 and ARM64 after the release workflow completes. Prefer version tags for
repeatable deployments. Try the published image with simulated data:

```sh
export TIMONE_TOKEN="$(openssl rand -hex 32)"
docker run --rm --name timone --read-only --cap-drop ALL \
  --security-opt no-new-privileges:true \
  -p 127.0.0.1:8080:8080 \
  -e TIMONE_MODE=demo -e TIMONE_ENV=development -e TIMONE_TOKEN \
  corvaglia91/timone:latest
```

Open <http://127.0.0.1:8080> and enter the token. Stop with Ctrl+C.
The image runs as UID/GID `10001:10001` and defaults to `incluster` mode on
port 8080. In Kubernetes, assign a ServiceAccount with the required read
permissions and configure `TIMONE_TOKEN` or `TIMONE_TOKEN_FILE` through a Secret.
See [.env.example](.env.example) for scope, authentication, and public URL settings.

For a kubeconfig mounted read-only at `/config/kubeconfig`, set
`TIMONE_MODE=local` and `KUBECONFIG=/config/kubeconfig`. Make the file and its
referenced certificates readable by UID 10001. The image contains CA certificates
but no cloud provider CLIs: credential plugins require a custom image containing
those tools and explicit `--allow-exec-auth`. Optional persistent history requires
a writable volume owned by UID 10001.

## Docker Compose demo

Docker Compose builds the application and starts it with simulated data. It does not mount your kubeconfig.

```sh
export TIMONE_TOKEN="$(openssl rand -hex 32)"
docker compose up --build -d
```

Open <http://127.0.0.1:8080> and enter the token at the login screen. Keep the token available in your shell for subsequent Compose commands.

```sh
docker compose down
```

The host port is bound to loopback. Set `TIMONE_PORT` before starting Compose to use another port.

## Configuration and authentication

Timone reads environment variables directly. It **does not automatically load `.env` files**; Docker Compose separately uses its own environment-file handling. See [.env.example](.env.example) for the full configuration reference.

| Setting | Purpose |
| --- | --- |
| `TIMONE_MODE` | `local`, `incluster`, or `demo`; the CLI defaults to `local`. |
| `TIMONE_LISTEN` | Listen address; defaults to `127.0.0.1:8080`. |
| `KUBECONFIG`, `TIMONE_CONTEXT`, `TIMONE_NAMESPACE` | Local cluster credentials and resource scope. |
| `TIMONE_TOKEN` / `TIMONE_TOKEN_FILE` | Shared authentication token; configure only one source. |
| `TIMONE_PUBLIC_URL` | External origin, including scheme, when serving behind a reverse proxy. |
| `TIMONE_ALLOW_EXEC_AUTH` | Explicit opt-in for trusted kubeconfig credential plugins. |
| `TIMONE_PROMETHEUS_URL` | Explicit opt-in for historical metrics; configure cluster isolation and credentials as needed. |
| `TIMONE_CUSTOM_RESOURCES` | Explicit allowlist of CRD names for metadata and condition inspection. |
| `TIMONE_HISTORY_DIRECTORY` | Opt-in directory for persistent periodic observations; disabled when empty. |
| `TIMONE_RUNBOOKS_FILE` | Administrator-maintained JSON file of HTTPS runbook references, loaded at startup. |
| `TIMONE_HELM_DETAILS` | Opt-in for decoded Helm history summaries; requires Secret list permission. |

An authentication token is required for non-loopback listeners and all `incluster` deployments. Tokens must contain 32–512 printable ASCII characters without spaces. Browser users log in with the token; API and MCP clients can send `Authorization: Bearer <token>`. Token files support credential rotation.

For shared deployments, terminate HTTPS at a reverse proxy and restrict direct access to Timone's HTTP listener to that proxy or an equivalent private network boundary. Protect the proxy-to-backend connection as well if it crosses an untrusted network. Gateway sign-in identifies users for audit logging. Kubernetes reads use the configured backend credential and its RBAC grants for every viewer.

For an authenticated identity gateway, set `TIMONE_AUTH_MODE=proxy`, configure direct gateway peer CIDRs in `TIMONE_TRUSTED_PROXIES`, and set an HTTPS `TIMONE_PUBLIC_URL`. The gateway must supply `X-Forwarded-User` and the shared credential in `X-Timone-Proxy-Token`, replacing incoming client values. Proxy mode requires a token and does not accept browser token login.

Timone uses the backend's Kubernetes credentials for resource access. UI authentication does not create a separate Kubernetes identity for each user. Grant that backend identity only the access appropriate for its audience. Secret payloads are redacted from responses, but granting Secret list access still permits the process to read them.

## Observation history

Persistent history is optional and configured for CLI/server deployments; desktop keeps it disabled. Set `TIMONE_HISTORY_DIRECTORY` to an absolute, owner-only directory with permissions `0700`. The default limits are seven days, 64 MiB, and one sample every 30 seconds. Configure them with `TIMONE_HISTORY_RETENTION_HOURS`, `TIMONE_HISTORY_MAX_MIB`, and `TIMONE_HISTORY_INTERVAL_SECONDS`. A global 2,000-record cap and the disk budget can shorten the retained duration. Event messages and resource configurations are excluded from persisted history.

## MCP and HTTP endpoints

Connect a compatible MCP client to `http://127.0.0.1:8080/mcp` using Streamable HTTP. Supply the bearer token when authentication is enabled. Tools expose read-only cluster overviews, resource inspection, diagnostics, topology, and other investigations, subject to the same configured scope and Kubernetes permissions as the UI.

The backend also serves its HTTP API under `/api/v1`, live updates at `/api/v1/stream`, and unauthenticated health probes at `/healthz` and `/readyz`.

## Desktop development

The Electron application launches a bundled Go backend. After building the frontend as above, prepare a backend for your host platform and start the app:

```sh
mkdir -p desktop/resources
go build -trimpath -o desktop/resources/timone ./cmd/timone
pnpm --dir desktop install --frozen-lockfile
pnpm --dir desktop start
```

On Windows, name the backend `timone.exe`. Desktop packaging is configured in [desktop/builder.cjs](desktop/builder.cjs); `pnpm --dir desktop run dist` builds the configured installers for the host platform.

macOS builds signed ad hoc use the manual update flow. For the first upgrade from an older ad-hoc build, quit Timone and install the new release from GitHub. Automatic macOS installation requires a verified Developer ID build in a writable location.

## Contributing 🤝

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Changelog 📜

Detailed release history and version changes can be found in [CHANGELOG.md](CHANGELOG.md).

## Security 🔐

If you discover a security vulnerability, please see our [Security Policy](SECURITY.md).

## License 📝

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

## Author ✍️

[Salvatore Corvaglia](https://github.com/salvatorecorvaglia)
