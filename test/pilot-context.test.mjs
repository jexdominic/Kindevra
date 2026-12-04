import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalChat } from '../public/local-chat.js';
test('single-turn replies omit history and are not remembered', async () => {
  let payload;
  const chat = new LocalChat(async (_, options) => {
    payload = JSON.parse(options.body);
    return {ok:true, json:async () => ({text:'Response'})};
  });
  chat.remember('Earlier message','Earlier reply');
  await chat.reply('Current message', {}, {includeHistory:false});
  assert.deepEqual(payload.messages,[{role:'user', content:'Current message'}]);
  assert.equal(chat.history.length,2);
});
