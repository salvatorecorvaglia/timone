import { expect, it } from 'vitest';
import type { AccessSession, ResourcePage, Workspace } from '../types';
import fixtureData from '../test-fixtures.json';

// Direct assignment checks the actual Go-generated fields and types at compile time.
const workspace: Workspace = fixtureData['/api/v1/workspace'];
const session: AccessSession = fixtureData['/api/v1/session'];

it('keeps Go workspace and session responses aligned with their frontend contracts', () => {
  expect(Object.keys(workspace).sort()).toEqual([
    'context',
    'contexts',
    'enabled',
    'message',
    'namespace',
    'revision',
  ]);
  expect(workspace.revision).toBeGreaterThan(0);
  expect(workspace.contexts).toEqual([]);
  expect(session).toMatchObject({
    authenticated: true,
    mode: 'token',
    identity: { method: 'anonymous' },
  });
});

it('keeps bounded inventory pages and query errors compatible with the frontend', () => {
  const page: ResourcePage = fixtureData['/api/v1/resources?kind=Pod&limit=25&offset=5000'];
  expect(page).toMatchObject({ items: [], offset: 5000, limit: 25, truncated: false });
  expect(page.total).toBeGreaterThan(0);
  expect(fixtureData['/api/v1/resources?kind=Pod&limit=25&offset=5001']).toMatchObject({
    error: { code: 400, message: expect.any(String) },
  });
});
