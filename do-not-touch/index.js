export default function pLimit(concurrency = 1) {
  if (validate(concurrency))
    throw new TypeError("Input is invalid number: ", concurrency);

  const taskQueue = [];

  let activeCount = 0;

  function runNext() {
    if (activeCount >= concurrency) return;

    while (taskQueue.length && activeCount < concurrency) {
      const task = taskQueue.shift();
      const { job, res, rej } = task;

      activeCount++;

      try {
        Promise.resolve(job())
          .then(res, rej)
          .finally(() => {
            activeCount--;
            runNext();
          });
      } catch (error) {
        rej(error);
        activeCount--;
        runNext();
      }
    }
  }

  function limit(job, ...args) {
    const task = new Promise((res, rej) => {
      const task = {
        res,
        rej,
        job: job.bind(this, ...args)
      };
      taskQueue.push(task);
      runNext();
    });

    return task;
  }

  Object.defineProperties(limit, {
    activeCount: {
      get() {
        return activeCount;
      }
    },
    pendingCount: {
      get() {
        return taskQueue.length;
      }
    },
    clearQueue: {
      value() {
        taskQueue.length = 0;
      }
    },
    concurrency: {
      get() {
        return concurrency;
      },
      set(value) {
        if (validate(value))
          throw new TypeError("Input is invalid number: ", value);

        concurrency = value;
        runNext();
      }
    },
    map: {
      value(iterable, mapper) {
        return Promise.all(
          Array.from(iterable, (value, index) => limit(mapper, value, index))
        );
      }
    }
  });

  return limit;
}

function validate(arg) {
  return (
    Number.isNaN(arg) ||
    arg < 1 ||
    (!Number.isInteger(arg) && arg !== Number.POSITIVE_INFINITY)
  );
}
