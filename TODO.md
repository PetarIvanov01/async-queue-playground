# p-limit implementation milestones

Work through these in order. The tests are already written, so you can use them as feedback while you implement.

Try to keep `src/index.js` small. Most of the work is managing three pieces of state:

- the configured concurrency
- the number of currently running jobs
- the queue of jobs waiting to run

## 1. Validate concurrency

Rules:

- Accept positive integers.
- Accept `Number.POSITIVE_INFINITY`.
- Reject `0`, negative numbers, decimals, `NaN`, strings, and other invalid values.

Suggested test:

```sh
node --test --test-name-pattern "validates concurrency"
```

Watch for:

- `Infinity` is allowed, even though it is not an integer.
- `Number.isNaN()` is safer than global `isNaN()`.

## 2. Return a limit function

`pLimit(2)` should return a function:

```js
const limit = pLimit(2);
const result = await limit(async () => "value");
```

That returned promise should resolve to the task result.

Watch for:

- `limit(fn)` must return the promise created for that queued job.
- Returning from inside a `new Promise((resolve, reject) => {})` callback does not return from `limit()`.

## 3. Queue first, run later

When `limit(fn, ...args)` is called, create a queue item instead of running `fn` immediately.

A queue item needs enough information to run the job later and settle the promise that was returned to the caller.

Watch for:

- Store the job together with its `resolve` and `reject`.
- Preserve `...args` so `limit(fn, arg1, arg2)` works.
- The queue should contain work that has not started yet.

Suggested test:

```sh
node --test --test-name-pattern "passes arguments"
```

## 4. Track queue state

Add:

- `limit.activeCount`
- `limit.pendingCount`

These are getters, not normal values, because they should always reflect current state.

Watch for:

- `activeCount` means running now.
- `pendingCount` means waiting in the queue.

## 5. Enforce concurrency

If concurrency is `2`, no more than two task functions should run at the same time.

Hint: separating "enqueue a task" from "try to start queued work" usually makes this easier.

Watch for:

- A loop that only checks `queue.length` can accidentally start the whole queue.
- Start queued work only while there is both pending work and free capacity.
- When a task finishes, free one active slot and try the queue again.

Suggested test:

```sh
node --test --test-name-pattern "runs no more"
```

## 6. Keep draining after errors

If a task rejects, its returned promise should reject, but the queue should still continue.

Watch for:

- Both async rejections and synchronous throws should release an active slot.
- A job may return a plain value or a promise.

Suggested test:

```sh
node --test --test-name-pattern "propagates task rejections"
```

## 7. Add queue helpers

Implement:

- `limit.clearQueue()`
- `limit.concurrency` getter and setter
- `limit.map(iterable, mapper)`

Watch for:

- `queue.length = 0` clears an array in place.
- If `concurrency` increases, queued work may be able to start immediately.
- `limit.map()` should preserve output order, just like `Promise.all()`.

## 8. Run everything

```sh
node --test
node examples/basic.js
```
