import { test, expect } from '@playwright/test';
test('keyboard navigation and urgent support dialog',async ({page}) => {
  await page.goto('/');
  const library = page.getByRole('button',{name:/Practice library/});
  await library.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#exercise-list')).toBeVisible();
  const help = page.locator('#help');
  await help.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(help).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('forgetting a practice and clearing the conversation',async ({page}) => {
  await page.goto('/');
  const send = async text => {
    await page.getByLabel('Your message',{exact:true}).fill(text);
    await page.getByRole('button',{name:'Send message'}).click();
  };
  await page.locator('#preference').selectOption('steps');
  await send('Grounding helps me');
  await send('What now?');
  const latest = page.locator('#messages article').last();
  await expect(latest).toContainText('support beneath your feet');
  await send('forget practice preferences');
  await send('What now?');
  await expect(latest).not.toContainText('support beneath your feet');
  await page.locator('#clear').click();
  await expect(page.locator('#preference')).toHaveValue('listen');
  await expect(page.locator('#messages article')).toHaveCount(1);
});
