import { test, expect } from '@playwright/test';

const emptyCatalog = { products: [], collections: [] };
const populatedCatalog = {
  collections: [{ slug: 'dice', name: 'Dice', description: 'Tabletop dice.', icon: 'dice' }],
  products: [{ id: 'test-dice', slug: 'test-dice', name: 'Test dice', category: 'dice',
    art: 'dice', description: 'Synthetic tabletop dice.', details: [], specifications: [],
    variants: [{ id: 'plain', label: 'Plain', price_cents: 100 }] }],
};
const noindex = page => page.locator('meta[name="robots"][data-ef-page-noindex]');
const catalog = (page, data = emptyCatalog) =>
  page.route('**/api/catalog', route => route.fulfill({ json: data }));

// Vite preview is the browser harness, not Caddy. HTTP 404 assertions belong
// in seo-caddy.test.mjs; these tests verify the rendered SPA's indexing policy.
test('the Google-flagged empty search is noindex and clearing it restores the shop', async ({ page }) => {
  await catalog(page);
  await page.goto('/shop?q=dice');
  await expect(page.getByRole('heading', { name: 'No artifacts found' })).toBeVisible();
  await expect(noindex(page)).toHaveCount(1);
  await expect(noindex(page)).toHaveAttribute('content', 'noindex');
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(noindex(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Explore the archive.' })).toBeVisible();
});

test('populated search stays functional and noindex, with clean navigation and history', async ({ page }) => {
  await catalog(page, populatedCatalog);
  await page.goto('/shop?q=dice');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await expect(noindex(page)).toHaveCount(1);
  await page.getByRole('link', { name: 'View Test dice', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Test dice' })).toBeVisible();
  await expect(noindex(page)).toHaveCount(0);
  await page.goBack();
  await expect(noindex(page)).toHaveCount(1);
  await page.getByRole('link', { name: 'Eldritch Fable preview home' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Adventures Become Real' })).toBeVisible();
  await expect(noindex(page)).toHaveCount(0);
});

test('search metadata exists during catalog loading and accepts empty and encoded q', async ({ page }) => {
  let releaseCatalog;
  const ready = new Promise(resolve => { releaseCatalog = resolve; });
  await page.route('**/api/catalog', async route => {
    await ready;
    await route.fulfill({ json: emptyCatalog });
  });
  try {
    await page.goto('/shop?q=dice');
    await expect(page.getByText('Loading the collection…')).toBeVisible();
    await expect(noindex(page)).toHaveCount(1);
  } finally { releaseCatalog(); }
  await expect(page.getByRole('heading', { name: 'No artifacts found' })).toBeVisible();
  for (const path of ['/shop?q=', '/shop/?q', '/SHOP?%71=dice', '/%73hop?q=dice', '/sh%6Fp/?q=dice', '/shop?q=dice&q=map']) {
    await page.goto(path);
    await expect(noindex(page)).toHaveCount(1);
    await expect(noindex(page)).toHaveAttribute('content', 'noindex');
  }
});

test('unknown routes and absent catalog slugs are noindex and recover without a reload', async ({ page }) => {
  await catalog(page, populatedCatalog);
  for (const path of ['/unknown-ef-route', '/unknown/nested/?ref=test', '/products/not-present', '/collections/not-present']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'This artifact could not be found.' })).toBeVisible();
    await expect(noindex(page)).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Adventures Become Real' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Browse all products', exact: true }).click();
    await expect(page).toHaveURL(/\/shop$/);
    await expect(noindex(page)).toHaveCount(0);
    await expect(page.locator('.product-card')).toHaveCount(1);
  }
});

test('valid pages retain their SEO metadata and a temporary catalog error is not a missing item', async ({ page }) => {
  await page.addInitScript(() => {
    // Stand in for separately maintained SEO tags; the patch must not own them.
    addEventListener('DOMContentLoaded', () => {
      const robots = document.createElement('meta');
      robots.name = 'robots'; robots.content = 'max-image-preview:large'; robots.id = 'existing-seo-robots';
      const canonical = document.createElement('link');
      canonical.rel = 'canonical'; canonical.href = 'https://example.invalid/existing'; canonical.id = 'existing-seo-canonical';
      document.head.append(robots, canonical);
    }, { once: true });
  });
  await catalog(page, populatedCatalog);
  await page.goto('/products/not-present');
  await expect(noindex(page)).toHaveCount(1);
  await expect(page.locator('#existing-seo-robots')).toHaveAttribute('content', 'max-image-preview:large');
  await page.getByRole('link', { name: 'Browse all products', exact: true }).click();
  await expect(noindex(page)).toHaveCount(0);
  await expect(page.locator('#existing-seo-robots')).toHaveAttribute('content', 'max-image-preview:large');
  await expect(page.locator('#existing-seo-canonical')).toHaveAttribute('href', 'https://example.invalid/existing');
  for (const path of ['/', '/shop', '/shop?utm_source=test', '/products/test-dice', '/collections/dice']) {
    await page.goto(path);
    await expect(page.locator('main')).toBeVisible();
    await expect(noindex(page)).toHaveCount(0);
  }
  await page.unroute('**/api/catalog');
  await page.route('**/api/catalog', route => route.fulfill({ status: 503, json: { error: 'UNAVAILABLE' } }));
  await page.goto('/products/test-dice');
  await expect(page.getByRole('heading', { name: 'The collection is temporarily unavailable.' })).toBeVisible();
  await expect(noindex(page)).toHaveCount(0);
});
