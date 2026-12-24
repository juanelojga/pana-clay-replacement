import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App.svelte';
import { createApi } from './lib/api';
import { Trick } from './dev/mock-sdk';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

function openList() {
  const api = createApi(Trick({ id: 'com.test' }));
  render(App, { api });
  return api;
}

it('filters companies by name or domain without changing the saved list', async () => {
  const api = openList();
  expect(await screen.findByText('Northstar Labs')).toBeTruthy();
  const search = screen.getByRole('searchbox');
  await fireEvent.input(search, { target: { value: 'LABS' } });
  expect(screen.queryByText('Pine Works')).toBeNull();
  expect(screen.getByText('Northstar Labs')).toBeTruthy();
  await fireEvent.input(search, { target: { value: ' WWW.PINE.EXAMPLE. ' } });
  expect(screen.getByText('Pine Works')).toBeTruthy();
  expect(screen.queryByText('Northstar Labs')).toBeNull();
  await fireEvent.input(search, { target: { value: 'missing' } });
  expect(screen.getByText('No matching companies')).toBeTruthy();
  expect(await api.listCompanies()).toHaveLength(3);
});

it('adds the first company and keeps duplicate feedback visible', async () => {
  localStorage.mockMode = 'empty';
  openList();
  expect(screen.getByLabelText('Loading your companies')).toBeTruthy();
  expect(await screen.findByText('No companies yet')).toBeTruthy();
  async function add() {
    await fireEvent.click(screen.getByRole('button', { name: 'Add company' }));
    await fireEvent.input(screen.getByLabelText('Company name'), { target: { value: 'Atlas' } });
    await fireEvent.input(screen.getByLabelText('Domain'), {
      target: { value: 'www.Atlas.Example' },
    });
    await fireEvent.click(screen.getByRole('button', { name: 'Save company' }));
  }
  await add();
  expect(await screen.findByText('atlas.example')).toBeTruthy();
  await add();
  expect(await screen.findByRole('alert')).toHaveProperty(
    'textContent',
    'That domain is already on the list.',
  );
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByLabelText('Domain').getAttribute('aria-invalid')).toBe('true');
});

it('can retry a failed initial load', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  localStorage.mockMode = 'error';
  openList();
  const retry = await screen.findByRole('button', { name: 'Try again' });
  localStorage.removeItem('mockMode');
  await fireEvent.click(retry);
  expect(await screen.findByText('Northstar Labs')).toBeTruthy();
});

it('preserves the form and offers a retry for a failed save', async () => {
  openList();
  await fireEvent.click(await screen.findByRole('button', { name: 'Add company' }));
  await fireEvent.input(screen.getByLabelText('Company name'), { target: { value: 'Atlas' } });
  await fireEvent.input(screen.getByLabelText('Domain'), { target: { value: 'atlas.example' } });
  localStorage.mockMode = 'error';
  await fireEvent.click(screen.getByRole('button', { name: 'Save company' }));
  expect((await screen.findByRole('alert')).textContent).toBe(
    'Could not save this company. Check your connection and try again.',
  );
  expect(screen.getByLabelText('Domain')).toHaveProperty('value', 'atlas.example');
});
