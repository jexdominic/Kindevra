import { test, expect } from '@playwright/test';

test('a practice can be repeated on request and forgotten on reset', async ({page}) => {
  await page.goto('/');
  await page.locator('#preference').selectOption('steps');
  const ask = async text => {
    await page.getByLabel('Your message', {exact:true}).fill(text);
    await page.getByRole('button', {name:'Send message'}).click();
    return page.locator('#messages article').last();
  };
  await expect(await ask('I feel stressed')).toContainText('support beneath your feet');
  await expect(await ask('I feel stressed')).toContainText('repeat the practice');
  const replies = new Set();
  for (let i = 0; i < 3; i++) {
    const answer = await ask('I feel stressed');
    await expect(answer).not.toContainText('support beneath your feet');
    replies.add(await answer.innerText());
  }
  expect(replies.size).toBe(3);
  await expect(await ask('Repeat the practice')).toContainText('support beneath your feet');
  await page.locator('#clear').click();
  await page.locator('#preference').selectOption('steps');
  await expect(await ask('Repeat the practice')).toContainText('Which practice');
});
