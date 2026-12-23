import { expect, test } from '@playwright/test';

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const samplePost = {
  _id: '665f1c2e9b1e8a0012345678',
  authorUid: 'uid-1',
  username: 'moderator',
  caption: 'Match footage, round 12',
  mediaUrl: 'https://res.cloudinary.com/demo/image/upload/sample.png',
  createdAt: '2026-01-01T00:00:00.000Z',
};

test.beforeEach(async ({ page }) => {
  await page.routeWebSocket(/pusher\.com/, () => {}); // keep the realtime socket quiet and offline
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: [samplePost] }));
  await page.route('https://res.cloudinary.com/**', (route) =>
    route.fulfill({ contentType: 'image/png', body: TINY_PNG }),
  );
});

test('renders the feed with accessible actions and zero console problems', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') problems.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));

  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('JusticeForHimassTanVuu');
  await expect(page.getByText('Match footage, round 12')).toBeVisible();

  const like = page.getByRole('button', { name: 'Like this post' });
  await expect(like).toHaveAttribute('aria-pressed', 'false');
  await like.click();
  await expect(page.getByRole('button', { name: 'Unlike this post' })).toHaveAttribute('aria-pressed', 'true');

  expect(problems).toEqual([]);
});

test('stories open in a native dialog and close with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open story: Match timeline' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('signed-out visitors cannot see the upload form', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Sign in to submit evidence.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit evidence' })).toHaveCount(0);
});