import { expect, test, type Page } from '@playwright/test';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 109.95,
    description: 'Everyday forest pack',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/products',
  },
  {
    id: 2,
    title: 'Mens Casual T-Shirt',
    price: 22.3,
    description: 'Slim-fitting cotton shirt',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/products',
  },
];

async function mockProductsApi(page: Page) {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_PRODUCTS),
    });
  });
}

test.describe('Mini-Shop E2E flows', () => {
  test.beforeEach(async ({ page }) => {
    await mockProductsApi(page);
    await page.goto('./');
  });

  test('adds items, updates quantities, and persists cart across navigation and reload', async ({
    page,
  }) => {
    const addButtons = page.getByRole('button', { name: /add to cart/iu });
    await addButtons.first().click();
    await addButtons.first().click();

    await page.getByRole('button', { name: /open cart, 2 items/iu }).click();
    await expect(page.getByRole('heading', { name: /cart \(2\)/iu })).toBeVisible();

    await page
      .getByRole('button', {
        name: /increase quantity of fjallraven backpack/iu,
      })
      .click();
    await expect(page.getByText('$242.20')).toBeVisible();

    await page.getByRole('button', { name: /close cart/iu }).click();
    await page.getByRole('link', { name: 'About' }).click();
    await expect(page.getByRole('button', { name: /open cart, 3 items/iu })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: /open cart, 3 items/iu })).toBeVisible();
  });

  test('switches and persists light and dark themes', async ({ page }) => {
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: /switch to dark theme/iu }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});
