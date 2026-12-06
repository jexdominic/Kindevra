import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Practice library/ }).click();
});

for (const title of ['Come back to the present', 'Make room for a thought', 'Explore professional support']) {
  test(title + ' can be skipped, closed and restarted', async ({ page }) => {
    const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: title }) });
    const start = card.getByRole('button', { name: 'Start guided practice' });
    const guide = page.getByRole('dialog', { name: title });
    await start.click();
    await guide.getByText('Skip step').click();
    await expect(guide).toContainText('Step 2 of 3');
    await guide.getByText('Close practice').click();
    await expect(start).toBeFocused();
    await start.click();
    await expect(guide).toContainText('Step 1 of 3');
    await guide.getByRole('button', { name: 'Urgent support' }).click();
    await expect(page.locator('#support-dialog')).toBeVisible();
  });
}

test('declining grounding in the guide changes later suggestions', async ({ page }) => {
  await page.getByRole('article').filter({ hasText: 'Come back to the present' }).getByText('Start guided practice').click();
  const guide = page.getByRole('dialog');
  await guide.getByText('Next', { exact: true }).click();
  await guide.getByText('Skip step').click();
  await guide.getByText('Finish').click();
  await guide.getByRole('button', { name: 'Not helpful', exact: true }).click();
  await page.getByRole('button', { name: /My space/ }).click();
  await page.locator('#preference').selectOption('steps');
  const ask = async () => {
    await page.getByLabel('Your message', { exact: true }).fill('I feel stressed');
    await page.getByRole('button', { name: 'Send message' }).click();
  };
  await ask();
  const reply = page.locator('#messages article.kindevra').last();
  await expect(reply).not.toContainText('support beneath your feet');
  await page.locator('#clear').click();
  await page.locator('#preference').selectOption('steps');
  await ask();
  await expect(reply).toContainText('support beneath your feet');
});
