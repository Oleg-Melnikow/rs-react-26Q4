import { expect, test, type Page } from '@playwright/test';

const MOCK_AVATAR =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const rick = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
  image: MOCK_AVATAR,
};

const morty = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: { name: 'unknown' },
  location: { name: 'Citadel of Ricks' },
  image: MOCK_AVATAR,
};

async function mockCharactersApi(page: Page, onDetailsRequest?: () => Promise<void>) {
  await page.route('**/api/character**', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname.endsWith('/api/character/1')) {
      if (onDetailsRequest) {
        await onDetailsRequest();
      }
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

    if (name === 'Rick') {
      await route.fulfill({
        json: {
          info: { count: 1, pages: 1, next: null, prev: null },
          results: [rick],
        },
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
  await expect(page.getByText('Morty Smith')).toBeVisible();
});

test('searches characters, resets page to 1, and handles empty results', async ({ page }) => {
  await page.goto('/characters?page=2');
  await expect(page.getByText('Morty Smith')).toBeVisible();

  const searchInput = page.getByLabel(/search characters/iu);
  const searchButton = page.getByRole('button', { name: /^search$/iu });

  await searchInput.fill('Rick');
  await searchButton.click();
  await expect(page).toHaveURL(/\/characters\?page=1&search=Rick$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await searchInput.fill('Unknown');
  await searchButton.click();
  await expect(page).toHaveURL(/\/characters\?page=1&search=Unknown$/u);
  await expect(page.getByText(/no characters found/iu)).toBeVisible();

  await page.getByRole('button', { name: /clear/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('opens, closes, and handles 404 for character details in Outlet', async ({ page }) => {
  let releaseDetails!: () => void;
  const detailsGate = new Promise<void>((resolve) => {
    releaseDetails = resolve;
  });

  await page.unroute('**/api/character**');
  await mockCharactersApi(page, () => detailsGate);

  await page.goto('/characters?page=1&search=Rick');
  await expect(page.getByRole('button', { name: /close/iu })).toBeHidden();

  await page.getByRole('link', { name: /rick sanchez/iu }).click();
  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=Rick$/u);
  await expect(page.getByText(/loading character details/iu)).toBeVisible();

  releaseDetails();
  await expect(page.getByText('Citadel of Ricks')).toBeVisible();

  await page.getByRole('button', { name: /close/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1&search=Rick$/u);
  await expect(page.getByText('Citadel of Ricks')).toBeHidden();

  await page.goto('/characters/9999?page=1');
  await expect(page.getByRole('alert')).toContainText(/character not found/iu);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('navigates to About with author/course links and renders 404 on unknown route', async ({
  page,
}) => {
  await page.goto('/characters?page=1');

  await page.getByRole('link', { name: /about/iu }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: /about/iu })).toBeVisible();
  await expect(page.getByText(/author:/iu)).toBeVisible();
  await expect(page.getByRole('link', { name: /rs school react course/iu })).toHaveAttribute(
    'href',
    'https://rs.school/courses/reactjs',
  );

  await page.goto('/some-unknown-page');
  await expect(page.getByRole('heading', { name: /page not found/iu })).toBeVisible();

  await page.getByRole('link', { name: /back to catalog/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});
