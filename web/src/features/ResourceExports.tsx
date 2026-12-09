import { stringify } from 'yaml';
import { saveInvestigation as download } from '../lib/download';
import type { Cluster, Detail } from '../types';

export function ResourceExports({
  detail: d,
  cluster,
  kind,
  namespace: ns,
  name,
}: {
  detail: Detail;
  cluster: Cluster | undefined;
  kind: string;
  namespace: string;
  name: string;
}) {
  return (
    <>
      <button
        className="button"
        onClick={() =>
          download(
            'investigation.json',
            JSON.stringify(
              {
                schemaVersion: 1,
                cluster: cluster?.name,
                namespaceScope: cluster?.scope,
                mode: cluster?.mode,
                exportedAt: new Date().toISOString(),
                detail: d,
              },
              null,
              2,
            ),
            'application/json',
          )
        }
      >
        Export JSON
      </button>
      <button
        className="button"
        onClick={() =>
          download(
            'investigation.md',
            [
              '# Kubernetes investigation',
              `Cluster: ${cluster?.name ?? 'Unavailable'}`,
              `Mode: ${cluster?.mode ?? 'Unavailable'}`,
              '',
              `Resource: ${kind}/${ns}/${name}`,
              `Exported: ${new Date().toISOString()}`,
              '',
              d.history,
              '',
              d.redaction,
              '',
              '## Sanitized resource',
              '',
              '```yaml',
              stringify(d.manifest),
              '```',
              '',
              '## Events',
              ...d.events.map((event) => JSON.stringify(event)),
              '',
              '## Coverage warnings',
              ...d.warnings.map((warning) => `${warning.kind}: ${warning.message}`),
            ].join('\n'),
            'text/markdown',
          )
        }
      >
        Export Markdown
      </button>
    </>
  );
}
