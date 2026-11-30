import { test, expect } from '@playwright/test';

const todoItems = [
  'Buy milk',
  'Write Playwright tests',
  'Review HTML report',
  'Commit changes to Git',
];

const searchKeywords = [
  { keyword: 'locators', expectedPath: '/docs/locators', expectedHeading: 'Locators' },
  { keyword: 'assertions', expectedPath: '/docs/test-assertions', expectedHeading: 'Assertions' },
  { keyword: 'codegen', expectedPath: '/docs/codegen', expectedHeading: 'Generating tests' },
];

test.describe('TodoMVC demo cases', () => {
  test('can add and toggle multiple todo items', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');

    const input = page.getByPlaceholder('What needs to be done?');

    for (const item of todoItems) {
      await input.fill(item);
      await input.press('Enter');
    }

    await expect(page.getByTestId('todo-title')).toHaveCount(todoItems.length);

    for (let i = 0; i < todoItems.length; i++) {
      await expect(page.getByTestId('todo-title').nth(i)).toHaveText(todoItems[i]);
    }

    const firstToggle = page.getByRole('listitem').first().getByRole('checkbox');
    await firstToggle.check();
    await expect(firstToggle).toBeChecked();
  });

  test('can delete a todo item', async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');

    const input = page.getByPlaceholder('What needs to be done?');
    await input.fill('Temporary task');
    await input.press('Enter');

    const item = page.getByTestId('todo-item').first();
    await item.hover();
    await item.getByRole('button', { name: 'Delete' }).click();

    await expect(page.getByTestId('todo-title')).toHaveCount(0);
  });
});

for (const { keyword, expectedPath, expectedHeading } of searchKeywords) {
  test(`search docs for "${keyword}"`, async ({ page }) => {
    await page.goto('https://playwright.dev/');

    await page.getByRole('button', { name: 'Search' }).click();
    const searchBox = page.getByRole('searchbox', { name: 'Search' });
    await searchBox.fill(keyword);

    const hit = page.locator(`.DocSearch-Modal a[href*="${expectedPath}"]`).first();
    await expect(hit).toBeVisible();

    const targetUrl = await hit.getAttribute('href');
    expect(targetUrl).toBeTruthy();
    await page.goto(new URL(targetUrl!, 'https://playwright.dev/').toString());

    await expect(page.locator('h1')).toContainText(new RegExp(expectedHeading, 'i'));
  });
}