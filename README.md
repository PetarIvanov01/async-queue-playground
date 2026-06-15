# p-limit playground

This is a small playground for implementing the main ideas from the [`p-limit`](https://www.npmjs.com/package/p-limit) package yourself.

The goal is to learn how to:

- Keep a queue of async work.
- Run only `concurrency` tasks at the same time.
- Resolve each returned promise with the original task result.
- Continue draining the queue after fulfilled and rejected tasks.
- Inspect `activeCount` and `pendingCount`.
- Clear pending work with `clearQueue()`.
- Batch over an iterable with `limit.map()`.

## Usage

The implementation intentionally starts unfinished in `src/index.js`.

Run one test at a time while you build it:

```sh
node --test --test-name-pattern "validates concurrency"
node --test --test-name-pattern "runs no more"
node --test
```

After you implement `pLimit`, this kind of usage should work:

```js
import pLimit from './src/index.js';

const limit = pLimit(2);

const tasks = [100, 50, 20, 10].map((ms, index) => limit(async () => {
  await new Promise(resolve => setTimeout(resolve, ms));
  return index;
}));

console.log(await Promise.all(tasks));
```

Only two task functions run at a time, even though all four promises are created immediately.

## API

### `pLimit(concurrency)`

Creates a `limit` function. `concurrency` should be an integer greater than `0`, or `Infinity`.

### `limit(fn, ...args)`

Queues `fn` and returns a promise for its result.

Passing `...args` lets you avoid creating an extra closure:

```js
const value = await limit((a, b) => a + b, 2, 3);
```

### `limit.activeCount`

The number of tasks currently running.

### `limit.pendingCount`

The number of queued tasks waiting to run.

### `limit.clearQueue()`

Drops queued tasks that have not started yet. Already-running tasks continue.

### `limit.concurrency`

Gets or changes the current concurrency.

```js
limit.concurrency = 5;
```

### `limit.map(iterable, mapper)`

Runs a mapper over an iterable with the current concurrency limit:

```js
const result = await limit.map([1, 2, 3], async value => value * 2);
```

## Commands

```sh
node --test
node examples/basic.js
```

On this machine, PowerShell may block `npm.ps1`. If that happens, use `node --test` directly or run scripts through `npm.cmd`.
