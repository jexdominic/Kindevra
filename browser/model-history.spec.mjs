import { test, expect } from '@playwright/test';

const live = process.env.KINDEVRA_LIVE_MODEL === '1';

test('local history starts at opt-in and clears when withdrawn', async ({page}) => {
  test.setTimeout(live ? 360_000 : 30_000);
  if (!live) {
    await page.route('**/api/chat', route => route.fulfill({
      json: {text: 'Thanks for sharing.', generated: true}
    }));
  }
  await page.goto('/');
  const mode = page.locator('#local-consent');
  const history = page.locator('#model-history');
  const send = async text => {
    await page.getByLabel('Your message', {exact:true}).fill(text);
    const received = page.waitForResponse(r => r.url().endsWith('/api/chat'), {timeout: 100_000});
    await page.getByRole('button', {name:'Send message'}).click();
    const response = await received;
    expect(response.ok()).toBe(true);
    const reply = await response.json();
    expect(reply.generated).toBe(true);
    await expect(page.locator('#messages article').last().locator('p')).toHaveText(reply.text);
    return response.request().postDataJSON().messages;
  };
  await expect(history).toBeDisabled();
  await mode.check();
  const first = 'I spent the morning sorting postcards.';
  expect(await send(first)).toEqual([{role:'user', content:first}]);
  await history.check();
  const second = 'I found a postcard with a lighthouse.';
  expect(await send(second)).toEqual([{role:'user', content:second}]);
  const third = await send('I liked the blue ink.');
  expect(third.map(m => m.role)).toEqual(['user','assistant','user']);
  expect(third[0].content).toBe(second);
  await history.uncheck();
  const fourth = 'I am getting ready for lunch.';
  expect(await send(fourth)).toEqual([{role:'user', content:fourth}]);
  await history.check();
  await page.locator('#clear').click();
  await expect(history).not.toBeChecked();
  await history.check();
  await mode.uncheck();
  await mode.check();
  await expect(history).not.toBeChecked();
});

test('withdrawing history cancels a pending local reply', async ({page}) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  if (!live) {
    await page.route('**/api/chat', async route => {
      await gate;
      await route.fulfill({json:{text:'Late reply', generated:true}}).catch(() => {});
    });
  }
  await page.goto('/');
  await page.locator('#local-consent').check();
  await page.locator('#model-history').check();
  await page.getByLabel('Your message', {exact:true}).fill('I am planning a quiet evening.');
  const failed = page.waitForEvent('requestfailed', r => r.url().endsWith('/api/chat'));
  const started = page.waitForRequest(r => r.url().endsWith('/api/chat'));
  await page.getByRole('button', {name:'Send message'}).click();
  await started;
  await page.locator('#model-history').uncheck();
  release();
  await failed;
  await expect(page.locator('#local-status')).toContainText('History off');
  await expect(page.locator('#messages article').last()).toHaveClass(/user/);
  await expect(page.getByRole('button', {name:'Send message'})).toBeEnabled();
});
