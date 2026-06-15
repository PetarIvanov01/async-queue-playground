export default function pLimit(concurrency = 1) {
  if (typeof concurrency !== "number")
    throw new Error("Concurrency should be a number!");

  concurrency = Math.max(1, concurrency);

  // Suggested internal pieces:
  // - validate `concurrency`
  // - keep a queue of pending task runners
  // - track active tasks
  // - start queued work while activeCount < concurrency
  // - return a promise for each queued function's result
  // - continue the queue after both fulfilled and rejected tasks
  throw new Error("TODO: implement pLimit");
}
