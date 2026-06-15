import pLimit from "../do-not-touch/index.js";

const delay = (ms, value) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });

const limit = pLimit(2);
const jobs = [100, 50, 20, 10].map((ms, index) =>
  limit(async () => {
    console.log(
      `start ${index}; active=${limit.activeCount}; pending=${limit.pendingCount}`
    );
    const value = await delay(ms, index);
    console.log(`done ${index}`);
    return value;
  })
);
console.log(await Promise.all(jobs));
