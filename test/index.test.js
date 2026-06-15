import assert from "node:assert/strict";
import test from "node:test";
import pLimit from "../src/index.js";

const delay = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

test("runs no more than the configured number of promises at once", async () => {
  const limit = pLimit(2);
  let running = 0;
  let maxRunning = 0;

  const jobs = Array.from({ length: 8 }, (_, index) =>
    limit(async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await delay(5);
      running--;
      return index;
    })
  );

  assert.deepEqual(await Promise.all(jobs), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(maxRunning, 2);
});

test("exposes active and pending counts", async () => {
  const limit = pLimit(1);
  const first = limit(() => delay(20));
  const second = limit(() => delay(20));

  await delay(0);

  assert.equal(limit.activeCount, 1);
  assert.equal(limit.pendingCount, 1);

  await Promise.all([first, second]);

  assert.equal(limit.activeCount, 0);
  assert.equal(limit.pendingCount, 0);
});

test("passes arguments without creating extra closures at call sites", async () => {
  const limit = pLimit(1);
  const result = await limit((left, right) => left + right, 2, 3);

  assert.equal(result, 5);
});

test("propagates task rejections and keeps processing the queue", async () => {
  const limit = pLimit(1);

  const failed = limit(async () => {
    throw new Error("boom");
  });
  const recovered = limit(async () => "ok");

  await assert.rejects(failed, /boom/);
  assert.equal(await recovered, "ok");
});

test("clearQueue drops pending work", async () => {
  const limit = pLimit(1);
  let started = false;

  const first = limit(() => delay(10));
  limit(() => {
    started = true;
  });

  await delay(0);
  assert.equal(limit.pendingCount, 1);
  limit.clearQueue();
  assert.equal(limit.pendingCount, 0);

  await first;
  assert.equal(started, false);
});

test("map limits mapper concurrency and preserves result order", async () => {
  const limit = pLimit(2);
  let running = 0;
  let maxRunning = 0;

  const result = await limit.map([1, 2, 3, 4], async (value, index) => {
    running++;
    maxRunning = Math.max(maxRunning, running);
    await delay(5);
    running--;
    return value + index;
  });

  assert.deepEqual(result, [1, 3, 5, 7]);
  assert.equal(maxRunning, 2);
});

test("allows concurrency to be changed while work is pending", async () => {
  const limit = pLimit(1);
  let running = 0;
  let maxRunning = 0;

  const jobs = Array.from({ length: 4 }, () =>
    limit(async () => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await delay(10);
      running--;
    })
  );

  await delay(0);
  limit.concurrency = 3;

  await Promise.all(jobs);
  assert.equal(maxRunning, 3);
});

test("validates concurrency", () => {
  assert.throws(() => pLimit(0), TypeError);
  assert.throws(() => pLimit(1.5), TypeError);
  assert.throws(() => pLimit(Number.NaN), TypeError);
  assert.doesNotThrow(() => pLimit(Number.POSITIVE_INFINITY));
});
