import { expect, test, type Page } from '@playwright/test';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
  image: 'https://rickandmortyapi.com',
};

const morty = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: { name: 'unknown' },
  location: { name: 'Citadel of Ricks' },
  image: 'https://rickandmortyapi.com',
};

async function mockCharactersApi(page: Page) {
  await page.route('**/api/character**', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.endsWith('/api/character/1')) {
      await route.fulfill({ json: rick });
      return;
    }

    if (url.pathname.endsWith('/api/character/9999')) {
      await route.fulfill({
        status: 404,
        json: { error: 'Character not found' },
      });
      return;
    }

    const name = url.searchParams.get('name') ?? '';
    if (name === 'Unknown') {
      await route.fulfill({
        status: 404,
        json: { error: 'There is nothing here' },
      });
      return;
    }

    const pageParam = url.searchParams.get('page') ?? '1';
    const results = pageParam === '2' ? [morty] : [rick];

    await route.fulfill({
      json: {
        info: { count: 2, pages: 2, next: null, prev: null },
        results,
      },
    });
  });
}

test.beforeEach(async ({ page }) => {
  await mockCharactersApi(page);
});

test('redirects root to /characters?page=1 and supports pagination with browser history', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.getByRole('button', { name: /next/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Morty Smith')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
});

test('searches characters, resets page to 1, and handles empty results', async ({ page }) => {
  await page.goto('/characters?page=2');
  await expect(page.getByText('Morty Smith')).toBeVisible();

  await page.getByLabel(/search characters/iu).fill('Unknown');
  await page.getByRole('button', { name: /^search$/iu }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=Unknown$/u);
  await expect(page.getByText(/no characters found/iu)).toBeVisible();

  await page.getByRole('button', { name: /clear/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('opens and closes character details in Outlet while preserving query params', async ({
  page,
}) => {
  await page.goto('/characters?page=1&search=Rick');

  await page.getByRole('link', { name: /rick sanchez/iu }).click();
  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=Rick$/u);
  await expect(page.getByText('Citadel of Ricks')).toBeVisible();

  await page.getByRole('button', { name: /close/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1&search=Rick$/u);
  await expect(page.getByText('Citadel of Ricks')).toBeHidden();
});

test('navigates to About and renders 404 on unknown route', async ({ page }) => {
  await page.goto('/characters?page=1');

  await page.getByRole('link', { name: /about/iu }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: /about/iu })).toBeVisible();

  await page.goto('/some-unknown-page');
  await expect(page.getByRole('heading', { name: /page not found/iu })).toBeVisible();

  await page.getByRole('link', { name: /back to catalog/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});
