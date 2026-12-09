import { fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { App } from '../app/App';
import { mockAPI, show } from './test-helpers';

it.each(['grants', 'invalid'])(
  'normalizes unsupported Deployment tab %s to Overview',
  async (tab) => {
    mockAPI();
    show(<App />, `/resources/Deployment/production/checkout-api?tab=${tab}&namespace=production`);
    await screen.findByRole('heading', { name: 'checkout-api' }, { timeout: 5000 });
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Resource information');
    await waitFor(() => expect(screen.getByTestId('location')).not.toHaveTextContent('tab='));
    expect(screen.getByTestId('location')).toHaveTextContent('namespace=production');
  },
);

it('focuses and selects the first and last resource tabs with Home and End', async () => {
  mockAPI();
  show(<App />, '/resources/Deployment/production/checkout-api?namespace=production');
  const overview = await screen.findByRole('tab', { name: 'Overview' }, { timeout: 5000 });
  const tabs = screen.getAllByRole('tab');
  const last = tabs[tabs.length - 1];
  overview.focus();
  fireEvent.keyDown(overview, { key: 'End' });
  expect(last).toHaveFocus();
  expect(last).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', last.id);
  fireEvent.keyDown(last, { key: 'Home' });
  expect(overview).toHaveFocus();
  expect(overview).toHaveAttribute('aria-selected', 'true');
});
