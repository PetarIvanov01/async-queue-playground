export default function pLimit(concurrency) {
  validateConcurrency(concurrency);

  const queue = [];
  let activeCount = 0;

  const resumeNext = () => {
    if (activeCount >= concurrency || queue.length === 0) {
      return;
    }

    activeCount++;
    const next = queue.shift();
    next();
  };

  const next = () => {
    activeCount--;
    resumeNext();
  };

  const run = async (function_, resolve, arguments_) => {
    const result = (async () => function_(...arguments_))();
    resolve(result);

    try {
      await result;
    } catch {}

    next();
  };

  const enqueue = (function_, resolve, arguments_) => {
    queue.push(run.bind(undefined, function_, resolve, arguments_));
    queueMicrotask(resumeNext);
  };

  const generator = (function_, ...arguments_) => new Promise(resolve => {
    enqueue(function_, resolve, arguments_);
  });

  Object.defineProperties(generator, {
    activeCount: {
      get: () => activeCount
    },
    pendingCount: {
      get: () => queue.length
    },
    clearQueue: {
      value: () => {
        queue.length = 0;
      }
    },
    concurrency: {
      get: () => concurrency,
      set: newConcurrency => {
        validateConcurrency(newConcurrency);
        concurrency = newConcurrency;

        queueMicrotask(() => {
          while (activeCount < concurrency && queue.length > 0) {
            resumeNext();
          }
        });
      }
    },
    map: {
      value: async (iterable, mapperFunction) => Promise.all(
        Array.from(iterable, (value, index) => generator(mapperFunction, value, index))
      )
    }
  });

  return generator;
}

function validateConcurrency(concurrency) {
  if (!((Number.isInteger(concurrency) || concurrency === Number.POSITIVE_INFINITY) && concurrency > 0)) {
    throw new TypeError('Expected `concurrency` to be a number from 1 and up');
  }
}
