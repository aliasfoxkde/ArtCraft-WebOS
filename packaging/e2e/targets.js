const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function waitForPageTarget(readTargets, { attempts = 50, interval = 100, wait = sleep } = {}) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const target = (await readTargets()).find((candidate) => candidate.type === 'page');
    if (target) return target;
    if (attempt + 1 < attempts) await wait(interval);
  }
  throw new Error('chromium did not publish a page target');
}
