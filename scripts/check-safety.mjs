// Fails if files that would be committed contain secrets or personal data files.
// Scans tracked and untracked-but-not-ignored files (what `git add -A` would include).
// Usage: npm run check:safety
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

const forbiddenNames = [
  [/(^|\/)\.env($|\.(?!example$))/, 'environment file'],
  [
    /\.(csv|tsv|xlsx?|ofx|qif|qfx)$/i,
    'spreadsheet / bank export (possible personal financial data)',
  ],
  [/\.(pem|key|p12|pfx|keystore)$/i, 'key or certificate'],
  [/(^|\/)id_(rsa|ed25519|ecdsa)/, 'SSH private key'],
  [/(^|\/)\.claude\/settings\.local\.json$/, 'local agent settings'],
  // CV PDFs may contain private contact details; only paths in `approvedPdfs` are allowed.
  [/\.pdf$/i, 'PDF not in approvedPdfs (only an approved, current CV may be published)'],
];

const secretPatterns = [
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'GitHub token'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}/, 'GitHub fine-grained token'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS access key id'],
  [/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/, 'private key'],
  [/\bsk-ant-[A-Za-z0-9_-]{20,}/, 'Anthropic API key'],
  [/\bsk-[A-Za-z0-9]{32,}\b/, 'API secret key'],
  [/\bxox[abpr]-[A-Za-z0-9-]{10,}/, 'Slack token'],
];

// Add an approved, current CV here (e.g. 'public/su-shwe-yi-tun-cv.pdf') and set profile.cvPdf.
const approvedPdfs = [];

const problems = [];
for (const file of files) {
  for (const [pattern, label] of forbiddenNames) {
    if (pattern.test(file) && !approvedPdfs.includes(file)) problems.push(`${file}: ${label}`);
  }
  if (file === 'package-lock.json' || statSync(file, { throwIfNoEntry: false })?.size > 2_000_000)
    continue;
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\u0000')) continue; // binary
  for (const [pattern, label] of secretPatterns) {
    if (pattern.test(text)) problems.push(`${file}: looks like a ${label}`);
  }
}

if (problems.length) {
  console.error(`✗ Repository safety check failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ ${files.length} files checked: no secrets or personal data files`);
