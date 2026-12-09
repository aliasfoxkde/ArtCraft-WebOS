import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dynamicDescriptions = new Set(['file-size-outlier', 'comment-ratio-outlier']);

export function semanticRows(scan) {
  return scan.findings.map((finding) => {
    const description = dynamicDescriptions.has(finding.pattern)
      ? 'statistical outlier measurement'
      : finding.description;
    return [finding.pattern, finding.category, finding.severity, finding.location.file, description]
      .map((value) => String(value ?? '').replaceAll('\\', '\\\\').replaceAll('\t', '\\t').replaceAll('\n', '\\n'))
      .join('\t');
  }).sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const scan = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  process.stdout.write(`${semanticRows(scan).join('\n')}\n`);
}
