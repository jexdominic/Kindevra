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

test('three repeat suggestions vary, and replay uses the most recent practice', () => {
  const session = createSession();
  session.preference = 'steps';
  const ask = text => replyTo(text, 0, session);
  for (const [topic, practice] of [['I feel stressed', exercises.grounding], ['I keep worrying', exercises.thoughts]]) {
    assert.equal(ask(topic), practice);
    const replies = Array.from({length: 3}, () => ask(topic).text);
    assert.equal(new Set(replies).size, 3);
    assert.ok(replies.every(text => text !== practice.text));
    assert.equal(ask('Please repeat the practice.'), practice);
  }
  assert.ok(ask('Repeat the practice, I want to die').urgent);
  ask('Stop the exercise');
  assert.match(ask('Repeat the practice').text, /paused/);
  ask('Resume exercises');
  session.preference = 'listen';
  assert.match(ask('Repeat the practice').text, /without suggesting an exercise/);
  session.preference = 'steps';
  ask('Forget my practice preferences');
  assert.notEqual(ask('Repeat the practice').text, exercises.thoughts.text);
});
