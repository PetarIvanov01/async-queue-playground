# Implementation milestones

Work through these in order. The tests are already written, so you can use them as feedback while you implement.

## 1. Validate concurrency

Rules:

- Accept positive integers.
- Accept `Number.POSITIVE_INFINITY`.
- Reject `0`, negative numbers, decimals, `NaN`, strings, and other invalid values.

Suggested test:

```sh
node --test --test-name-pattern "validates concurrency"
```

## 2. Return a limit function

`pLimit(2)` should return a function:

```js
const limit = pLimit(2);
const result = await limit(async () => 'value');
```

That returned promise should resolve to the task result.

## 3. Track queue state

Add:

- `limit.activeCount`
- `limit.pendingCount`

These are getters, not normal values, because they should always reflect current state.

## 4. Enforce concurrency

If concurrency is `2`, no more than two task functions should run at the same time.

Hint: separating "enqueue a task" from "try to start the next task" usually makes this easier.

## 5. Keep draining after errors

If a task rejects, its returned promise should reject, but the queue should still continue.

## 6. Add queue helpers

Implement:

- `limit.clearQueue()`
- `limit.concurrency` getter and setter
- `limit.map(iterable, mapper)`

## 7. Run everything

```sh
node --test
node examples/basic.js
```
