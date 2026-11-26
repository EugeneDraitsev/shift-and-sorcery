/** Copies only the Cloudflare keys from .env into the GitHub repository secrets (never the other keys). */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
  const m = /^(CLOUDFLARE_ACCOUNT_ID|CLOUDFLARE_API_TOKEN)=(.+)$/.exec(line.trim());
  if (!m) continue;
  execFileSync('gh', ['secret', 'set', m[1]], { input: m[2], stdio: ['pipe', 'inherit', 'inherit'] });
  console.log(`set ${m[1]}`);
}
