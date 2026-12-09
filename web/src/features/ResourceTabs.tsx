import { useId, type ReactNode } from 'react';
import { Braces, Clock3, Code2, FileText, Layers3, ShieldCheck, Terminal } from 'lucide-react';
import { supportsResourceTab } from '../lib/resourceCapabilities';

export function ResourceTabs({
  kind,
  custom,
  eventCount,
  tab,
  onSelect,
  children,
}: {
  kind: string;
  custom: boolean;
  eventCount: number;
  tab: string;
  onSelect: (tab: string) => void;
  children: ReactNode;
}) {
  const tabsID = useId();
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Resource sections">
        {[
          { id: 'summary', name: 'Overview', icon: FileText },
          { id: 'manifest', name: custom ? 'Observed YAML' : 'Manifest', icon: Code2 },
          { id: 'events', name: `Events (${eventCount})`, icon: Clock3 },
          { id: 'grants', name: 'RBAC grants', icon: ShieldCheck },
          { id: 'network', name: 'Network paths', icon: Layers3 },
          { id: 'batch', name: 'Executions', icon: Clock3 },
          { id: 'efficiency', name: 'Resource efficiency', icon: Layers3 },
          { id: 'configuration', name: 'Configuration dependencies', icon: Braces },
          { id: 'termination', name: 'Deletion diagnostics', icon: Clock3 },
          { id: 'incident', name: 'Incident', icon: Clock3 },
          { id: 'scheduling', name: 'Scheduling', icon: Layers3 },
          { id: 'maintenance', name: 'Maintenance', icon: ShieldCheck },
          { id: 'rollout', name: 'Rollout', icon: Layers3 },
          { id: 'storage', name: 'Storage', icon: Layers3 },
          { id: 'logs', name: kind === 'Pod' ? 'Container logs' : 'Workload logs', icon: Terminal },
        ]
          .filter((t) => supportsResourceTab(kind, t.id, custom))
          .map((t) => (
            <button
              role="tab"
              id={`${tabsID}-${t.id}`}
              aria-controls={`${tabsID}-panel`}
              aria-selected={tab === t.id}
              tabIndex={tab === t.id ? 0 : -1}
              onKeyDown={(e) => {
                if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
                  e.preventDefault();
                  const buttons = Array.from(
                    e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>(
                      '[role=tab]',
                    ),
                  );
                  const i = buttons.indexOf(e.currentTarget);
                  const next =
                    buttons[
                      e.key === 'Home'
                        ? 0
                        : e.key === 'End'
                          ? buttons.length - 1
                          : (i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) %
                            buttons.length
                    ];
                  next.click();
                  next.focus();
                }
              }}
              key={t.id}
              onClick={() => onSelect(t.id)}
            >
              <t.icon size={14} />
              {t.name}
            </button>
          ))}
      </div>
      <div role="tabpanel" id={`${tabsID}-panel`} aria-labelledby={`${tabsID}-${tab}`}>
        {children}
      </div>
    </>
  );
}
