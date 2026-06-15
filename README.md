# p-limit playground

I made this project to practice the main ideas behind the [`p-limit`](https://www.npmjs.com/package/p-limit) npm package.

My goal is not to copy the package line by line. I want to understand how promise batching works, how to run async jobs in parallel with a maximum concurrency, and how a small queue-based scheduler can be built from scratch.

## What I am practicing

- Validating a concurrency value.
- Returning a function that schedules work.
- Keeping pending jobs in a queue.
- Running only a fixed number of jobs at the same time.
- Resolving each returned promise with the original job result.
- Continuing the queue after fulfilled, rejected, or synchronously thrown jobs.
- Tracking `activeCount` and `pendingCount`.
- Clearing pending work with `clearQueue()`.
- Mapping over an iterable with limited concurrency.

## Project structure

The active practice file is:

```txt
src/index.js
```

That file is intentionally reset to a shell so I/You can implement the package again later.

My completed implementation is saved here:

```txt
do-not-touch/index.js
```

The tests describe the behavior I am trying to build:

```txt
test/index.test.js
```

## How I use this playground

I work through one behavior at a time instead of trying to implement everything at once.

Useful focused test commands:

```sh
node --test --test-name-pattern "validates concurrency"
node --test --test-name-pattern "passes arguments"
node --test --test-name-pattern "runs no more"
node --test --test-name-pattern "propagates task rejections"
```

When I think the implementation is complete:

```sh
node --test
```

There is also a small example:

```sh
node examples/basic.js
```

## Expected usage

After I implement `pLimit`, I expect this kind of code to work:

```js
import pLimit from "./src/index.js";

const limit = pLimit(2);

const tasks = [100, 50, 20, 10].map((ms, index) =>
  limit(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    return index;
  })
);

console.log(await Promise.all(tasks));
```

Even though all tasks are scheduled immediately, only two task functions should run at the same time.

## API I am trying to recreate

### `pLimit(concurrency)`

Creates a `limit` function. `concurrency` should be a positive integer or `Infinity`.

### `limit(fn, ...args)`

Queues `fn` and returns a promise for its result.

```js
const value = await limit((a, b) => a + b, 2, 3);
```

### `limit.activeCount`

The number of jobs currently running.

### `limit.pendingCount`

The number of queued jobs waiting to run.

### `limit.clearQueue()`

Drops queued jobs that have not started yet.

### `limit.concurrency`

Gets or changes the current concurrency.

```js
limit.concurrency = 5;
```

### `limit.map(iterable, mapper)`

Runs a mapper over an iterable with the current concurrency limit.

```js
const result = await limit.map([1, 2, 3], async (value) => value * 2);
```
