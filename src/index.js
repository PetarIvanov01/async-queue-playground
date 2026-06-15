export default function pLimit(concurrency = 1) {
  // Playground shell:
  // Implement the p-limit behavior here.
  //
  // Suggested internal pieces:
  // - validate `concurrency`
  // - keep a queue of pending jobs
  // - track active jobs
  // - return a `limit(fn, ...args)` function
  // - make each `limit()` call return a promise for that job result
  // - start queued work only while activeCount < concurrency
  // - continue draining after fulfilled, rejected, and synchronously thrown jobs
  // - add `activeCount`, `pendingCount`, `clearQueue`, `concurrency`, and `map`
  //
  // A completed version is saved in:
  // implementations/my-implementation/index.js
  throw new Error("TODO: implement pLimit");
}
