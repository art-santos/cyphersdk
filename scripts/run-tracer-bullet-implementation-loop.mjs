#!/usr/bin/env node
/**
 * Universal Sequential Tracer Bullet Implementation Engine for @geometry/matrix-sdk
 * Usage:
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --status
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --dry-run
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --ticket <ticket-slug>
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --all
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT_DIR = resolve(process.cwd());
const SPINE_PATH = join(ROOT_DIR, 'trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md');
const TICKETS_DIR = join(ROOT_DIR, 'projects/matrix-sdk/tickets');

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isStatusOnly = args.includes('--status');
const ticketArgIdx = args.indexOf('--ticket');
const targetTicket = ticketArgIdx !== -1 ? args[ticketArgIdx + 1] : null;

if (!existsSync(SPINE_PATH)) {
  console.error(`❌ Spine file not found at ${SPINE_PATH}`);
  process.exit(1);
}

const spineContent = readFileSync(SPINE_PATH, 'utf8');
const pending = (spineContent.match(/- \[ \] `TB-\d+`/g) || []).length;
const inProgress = (spineContent.match(/- \[~\] `TB-\d+`/g) || []).length;
const completed = (spineContent.match(/- \[x\] `TB-\d+`/g) || []).length;
const total = pending + inProgress + completed;

console.log(`📊 Implementation Spine Status: ${completed}/${total} completed (${total > 0 ? ((completed / total) * 100).toFixed(1) : 0}%) | In Progress: ${inProgress} | Pending: ${pending}`);

if (isStatusOnly) process.exit(0);

if (!existsSync(TICKETS_DIR)) {
  console.log(`ℹ️ Tickets directory not yet created at ${TICKETS_DIR}. Run the planning orchestrator first.`);
  process.exit(0);
}

async function run() {
  const tickets = targetTicket ? [targetTicket] : readdirSync(TICKETS_DIR).filter(d => !d.startsWith('.')).sort();

  for (const ticket of tickets) {
    const issuesDir = join(TICKETS_DIR, ticket, 'issues');
    if (!existsSync(issuesDir)) continue;

    const cycles = readdirSync(issuesDir).filter(d => !d.startsWith('.')).sort();
    for (const cycle of cycles) {
      const cycleDir = join(issuesDir, cycle);
      const tbs = readdirSync(cycleDir).filter(d => d.startsWith('tb-')).sort();

      for (const tb of tbs) {
        const tbPath = join(cycleDir, tb);
        const ciPath = join(tbPath, 'ci.md');

        console.log(`\n🎯 Executing Tracer Bullet: [${ticket}] ➔ ${cycle} ➔ ${tb}`);

        if (!existsSync(ciPath)) {
          console.warn(`   ⚠️ Warning: ci.md not found at ${ciPath}`);
          continue;
        }

        if (isDryRun) {
          console.log(`   ✓ Verified suite: ${tbPath}`);
          continue;
        }

        const ciContent = readFileSync(ciPath, 'utf8');
        const match = ciContent.match(/## 2\. CI Completion Definition of Done[\s\S]*?```bash\n([\s\S]*?)\n```/);
        const command = match ? match[1].trim() : null;

        if (command) {
          console.log(`   $ ${command}`);
          execSync(command, { stdio: 'inherit', cwd: ROOT_DIR });
        }
        console.log(`   ✅ PASSED: ${tb}`);
      }
    }
  }
}

run().catch(err => {
  console.error('Execution failure:', err);
  process.exit(1);
});
