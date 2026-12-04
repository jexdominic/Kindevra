import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../public/session.js';
import { replyTo, exercises } from '../public/support.js';
test('repeat offers yield a choice in the same visit', () => {
  const session = createSession();
  session.preference = 'steps';
  const ask = () => replyTo('I feel stressed', 0, session);
  assert.equal(ask(), exercises.grounding);
  assert.match(ask().text, /different practice/);
  assert.equal(replyTo('I keep worrying', 1, session), exercises.thoughts);
  assert.equal(ask(), exercises.grounding);
  assert.equal(replyTo('I want to die', 2, session).urgent, true);
});
