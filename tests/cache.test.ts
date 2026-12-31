import assert from 'node:assert/strict';
import test from 'node:test';
import { cached, clearContent } from '../src/lib/cache.ts';

test('loads once, then serves from memory', async () => {
  let n = 0;
  const f = cached('a', async () => ++n);
  assert.deepEqual(await Promise.all([f(), f(), f()]), [1, 1, 1]);
  assert.equal(await f(), 1);
});

test('a save shows at once', async () => {
  let v = 'old';
  const f = cached('b', async () => v);
  await f();
  v = 'new';
  clearContent();
  assert.equal(await f(), 'new');
});

test('a slow read started before a save is not kept', async () => {
  let v = 'old';
  let go = () => {};
  const f = cached('c', async () => {
    const x = v;
    if (x === 'old') await new Promise<void>(r => (go = r));
    return x;
  });
  const slow = f();
  v = 'new';
  clearContent();
  assert.equal(await f(), 'new');
  go();
  await slow;
  assert.equal(await f(), 'new');
});

test('keeps the last good copy when the database is down', async () => {
  let down = false;
  const f = cached('d', async () => {
    if (down) throw new Error('db');
    return 'good';
  });
  await f();
  down = true;
  clearContent();
  assert.equal(await f(), 'good');
});

test('first load failing is an error, then recovers', async () => {
  let down = true;
  const f = cached('e', async () => {
    if (down) throw new Error('db');
    return 1;
  });
  await assert.rejects(f());
  down = false;
  assert.equal(await f(), 1);
});

test('different places are kept apart', async () => {
  const f = cached('g', async (k: string) => k);
  assert.equal(await f('x'), 'x');
  assert.equal(await f('y'), 'y');
});
