const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const COMMIT = /^[a-f0-9]{40}$/i;

function validateMetadata(version, commit) {
  if (!VERSION.test(version ?? '') || !COMMIT.test(commit ?? '')) {
    throw new Error('invalid FireCraft release metadata');
  }
  return { version, commit };
}

export function parseFirecraftReleaseMetadata({ buildInfo, versionJson } = {}) {
  if (typeof buildInfo === 'string') {
    const version = buildInfo.match(/^FireCraft (.+)$/m)?.[1];
    const commit = buildInfo.match(/^source: ([a-f0-9]{40})$/im)?.[1];
    return validateMetadata(version, commit);
  }

  let release;
  try {
    release = JSON.parse(versionJson ?? '');
  } catch {
    throw new Error('invalid FireCraft release metadata');
  }
  return validateMetadata(release?.version, release?.commit);
}

export async function fetchFirecraftReleaseMetadata(baseUrl, fetchImpl = globalThis.fetch) {
  const errors = [];
  for (const marker of ['BUILD-INFO.txt', 'version.json']) {
    let response;
    try {
      response = await fetchImpl(new URL(marker, baseUrl), { cache: 'no-store' });
    } catch (error) {
      errors.push(`${marker}: ${error?.message ?? 'request failed'}`);
      continue;
    }
    if (!response.ok) {
      errors.push(`${marker}: HTTP ${response.status}`);
      continue;
    }

    const body = await response.text();
    return parseFirecraftReleaseMetadata(marker === 'BUILD-INFO.txt'
      ? { buildInfo: body }
      : { versionJson: body });
  }

  throw new Error(`FireCraft release metadata unavailable: ${errors.join('; ')}`);
}
