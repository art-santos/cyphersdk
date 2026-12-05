#!/usr/bin/env node
/**
 * Parallel Implementation Engine & Continuous Autonomy Ralph-Loop Runner for @geometry/matrix-sdk
 * Powered by Caveman Stack (Durable SQLite Journaling, Receipts, Budget Caps, and Mutex Commits)
 * 
 * Usage:
 *   node scripts/run-parallel-implementation.mjs --status
 *   node scripts/run-parallel-implementation.mjs --dry-run
 *   node scripts/run-parallel-implementation.mjs --wave <0|1|2>
 *   node scripts/run-parallel-implementation.mjs --batch <1-5>
 *   node scripts/run-parallel-implementation.mjs --ticket <ticket-slug>
 *   node scripts/run-parallel-implementation.mjs --all-parallel
 */

import { readFileSync, writeFileSync, unlinkSync, existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { createClient } from '@libsql/client';

const ROOT_DIR = resolve(process.cwd());
const SPINE_PATH = join(ROOT_DIR, 'trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md');
const TICKETS_DIR = join(ROOT_DIR, 'projects/matrix-sdk/tickets');
const MUTEX_LOCK_FILE = join(ROOT_DIR, '.git', 'opencode-commit.lock');
const CAVEMAN_DB_PATH = join(ROOT_DIR, '.caveman/journal.sqlite');

const BATCH_DEFINITIONS = {
  1: {
    name: 'Foundations, Morphology & Matrix Optics',
    tickets: [
      '01-cleanup-frontend-artifacts',
      '02-global-axioms-domain-errors',
      '03-core-domain-vectors',
      '04-morphological-spelling-engine',
      '05-matrix-optics-toroidal-topology'
    ]
  },
  2: {
    name: 'Profiling, Turing Cribs & Paradigms 1-3',
    tickets: [
      '06-cryptanalytic-profiling',
      '07-turing-crib-dragging',
      '08-paradigm-1-monoalphabetic',
      '09-paradigm-2-homophonic',
      '10-paradigm-3-polygraphic'
    ]
  },
  3: {
    name: 'Paradigms 4-8: Rotors, Fractionation, Transposition, Hermetic Grids',
    tickets: [
      '11-paradigm-4-polyalphabetic',
      '12-paradigm-5-mechanical-rotors',
      '13-paradigm-6-fractionating',
      '14-paradigm-7-transposition',
      '15-paradigm-8-hermetic-grids'
    ]
  },
  4: {
    name: 'Magic Squares, CSP, Combinatorics, Sieve & Invariants',
    tickets: [
      '16-magic-squares-csp-solver',
      '17-combinatorics-lazy-streams',
      '18-phonetic-soundex-ai-filtration',
      '19-negative-selection-sieve',
      '20-positive-pattern-engine'
    ]
  },
  5: {
    name: 'Branching Tree, Recipes, Visualizers & Unified SDK',
    tickets: [
      '21-branching-hypothesis-tree',
      '22-executable-deciphering-recipes',
      '23-rule-of-thirds-visualizer',
      '24-unified-sdk-client'
    ]
  },
  6: {
    name: 'Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Engine',
    tickets: [
      '25-hebrew-fractal-tzeruf-engine'
    ]
  }
};

const WAVE_DEFINITIONS = {
  0: [
    '01-cleanup-frontend-artifacts',
    '02-global-axioms-domain-errors',
    '03-core-domain-vectors'
  ],
  1: [
    '04-morphological-spelling-engine',
    '05-matrix-optics-toroidal-topology',
    '06-cryptanalytic-profiling',
    '07-turing-crib-dragging',
    '08-paradigm-1-monoalphabetic',
    '09-paradigm-2-homophonic',
    '10-paradigm-3-polygraphic',
    '11-paradigm-4-polyalphabetic',
    '12-paradigm-5-mechanical-rotors',
    '13-paradigm-6-fractionating',
    '14-paradigm-7-transposition',
    '15-paradigm-8-hermetic-grids',
    '16-magic-squares-csp-solver',
    '17-combinatorics-lazy-streams',
    '18-phonetic-soundex-ai-filtration',
    '19-negative-selection-sieve',
    '20-positive-pattern-engine',
    '21-branching-hypothesis-tree',
    '22-executable-deciphering-recipes',
    '23-rule-of-thirds-visualizer'
  ],
  2: [
    '24-unified-sdk-client'
  ],
  3: [
    '25-hebrew-fractal-tzeruf-engine'
  ]
};

// --- Parse CLI Arguments ---
const args = process.argv.slice(2);
const isStatusOnly = args.includes('--status');
const isDryRun = args.includes('--dry-run');
const isAllParallel = args.includes('--all-parallel');
const isVerifyAll = args.includes('--verify-all');
const batchIdx = args.indexOf('--batch');
const targetBatch = batchIdx !== -1 ? parseInt(args[batchIdx + 1], 10) : null;
const waveIdx = args.indexOf('--wave');
const targetWave = waveIdx !== -1 ? parseInt(args[waveIdx + 1], 10) : null;
const ticketIdx = args.indexOf('--ticket');
const targetTicket = ticketIdx !== -1 ? args[ticketIdx + 1] : null;

// --- Initialize Caveman SQLite Journal ---
let db = null;
async function getDb() {
  if (!db) {
    db = createClient({ url: `file:${CAVEMAN_DB_PATH}` });
    await db.execute(`
      CREATE TABLE IF NOT EXISTS tracer_bullet_journal (
        tb_id TEXT PRIMARY KEY,
        ticket_slug TEXT NOT NULL,
        cycle_slug TEXT NOT NULL,
        tb_slug TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('PENDING', 'RUNNING', 'VERIFIED', 'FAILED')),
        iterations_count INTEGER DEFAULT 0,
        duration_ms INTEGER DEFAULT 0,
        commit_hash TEXT,
        command TEXT,
        receipt_json TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }
  return db;
}

// --- Parse Implementation Spine Map ---
function loadSpineMap() {
  if (!existsSync(SPINE_PATH)) return new Map();
  const content = readFileSync(SPINE_PATH, 'utf8');
  const map = new Map();
  let currentTicket = null;
  for (const line of content.split('\n')) {
    const ticketMatch = line.match(/\*Path:\s*`projects\/matrix-sdk\/tickets\/([^`\/]+)\/`/);
    if (ticketMatch) {
      currentTicket = ticketMatch[1];
      continue;
    }
    const tbMatch = line.match(/- \[([ x~!])\] `(TB-\d+)`:\s*(.*?)\s*\(`issues\/([^\/]+)\/([^\/]+)\/plan\.md`\)/);
    if (tbMatch && currentTicket) {
      const [_, status, tbId, title, cycle, tb] = tbMatch;
      map.set(`${currentTicket}/${cycle}/${tb}`, { tbId, status, title });
    }
  }
  return map;
}

let spineMap = loadSpineMap();

// --- Advisory Git Commit Mutex ---
function acquireCommitMutex(maxRetries = 20, retryDelayMs = 250) {
  let attempts = 0;
  while (existsSync(MUTEX_LOCK_FILE)) {
    if (attempts >= maxRetries) {
      console.warn(`⚠️ Mutex lock timeout (${maxRetries * retryDelayMs}ms). Clearing stale lock.`);
      try { unlinkSync(MUTEX_LOCK_FILE); } catch {}
      break;
    }
    const jitter = Math.floor(Math.random() * 100);
    execSync(`node -e 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ${retryDelayMs + jitter})'`);
    attempts++;
  }
  try {
    writeFileSync(MUTEX_LOCK_FILE, `${process.pid} ${Date.now()}`);
    return true;
  } catch (err) {
    return false;
  }
}

function releaseCommitMutex() {
  try {
    if (existsSync(MUTEX_LOCK_FILE)) {
      unlinkSync(MUTEX_LOCK_FILE);
    }
  } catch {}
}

function atomicGitCommit(message, targetDir) {
  const acquired = acquireCommitMutex();
  let commitHash = null;
  try {
    if (targetDir && existsSync(targetDir)) {
      execSync(`git add "${targetDir}"`, { stdio: 'pipe', cwd: ROOT_DIR });
    }
    execSync(`git add "${SPINE_PATH}"`, { stdio: 'pipe', cwd: ROOT_DIR });
    execSync(`git commit -m "${message.replace(/"/g, '\\"')}"`, { stdio: 'pipe', cwd: ROOT_DIR });
    commitHash = execSync('git rev-parse --short HEAD', { encoding: 'utf8', cwd: ROOT_DIR }).trim();
    console.log(`   📝 [caveman-commit] ${message} (commit: ${commitHash})`);
  } catch (err) {
    console.warn(`   ℹ️ [caveman-commit] No staging changes or commit skipped: ${err.message?.split('\n')[0]}`);
  } finally {
    releaseCommitMutex();
  }
  return commitHash;
}

function updateSpineCheckbox(tbId, status = 'x') {
  if (!existsSync(SPINE_PATH)) return;
  const content = readFileSync(SPINE_PATH, 'utf8');
  const targetRegex = new RegExp(`- \\[[ x~!]\\] \`${tbId}\``, 'g');
  const updated = content.replace(targetRegex, `- [${status}] \`${tbId}\``);
  if (content !== updated) {
    writeFileSync(SPINE_PATH, updated, 'utf8');
    spineMap = loadSpineMap();
  }
}

// --- Status Dashboard ---
async function displayStatusDashboard() {
  if (!existsSync(SPINE_PATH)) {
    console.error(`❌ Spine file not found at ${SPINE_PATH}`);
    process.exit(1);
  }

  const client = await getDb();
  const journalRows = await client.execute('SELECT tb_id, status, duration_ms, commit_hash FROM tracer_bullet_journal');
  const verifiedMap = new Map();
  for (const row of journalRows.rows) {
    verifiedMap.set(row.tb_id, row);
  }

  const spineContent = readFileSync(SPINE_PATH, 'utf8');
  const pendingMatches = spineContent.match(/- \[ \] `TB-\d+`/g) || [];
  const inProgressMatches = spineContent.match(/- \[~\] `TB-\d+`/g) || [];
  const completedMatches = spineContent.match(/- \[x\] `TB-\d+`/g) || [];
  const total = pendingMatches.length + inProgressMatches.length + completedMatches.length;

  console.log(`\n========================================================================`);
  console.log(`📊 MASTER IMPLEMENTATION SPINE STATUS (@geometry/matrix-sdk)`);
  console.log(`========================================================================`);
  console.log(`Spine Progress:    ${completedMatches.length}/${total} completed (${total > 0 ? ((completedMatches.length / total) * 100).toFixed(1) : 0}%) | In Progress: ${inProgressMatches.length} | Pending: ${pendingMatches.length}`);
  console.log(`Caveman Receipts:  ${verifiedMap.size} recorded in .caveman/journal.sqlite`);
  console.log(`------------------------------------------------------------------------`);
  console.log(`BATCH BREAKDOWN:`);

  for (let b = 1; b <= 6; b++) {
    const def = BATCH_DEFINITIONS[b];
    let bTotal = 0;
    let bCompleted = 0;

    for (const ticket of def.tickets) {
      const ticketSection = spineContent.split(`### 🎯 Ticket `).find(s => s.includes(ticket));
      if (ticketSection) {
        const tCompleted = (ticketSection.match(/- \[x\] `TB-\d+`/g) || []).length;
        const tPending = (ticketSection.match(/- \[ \] `TB-\d+`/g) || []).length;
        const tInProg = (ticketSection.match(/- \[~\] `TB-\d+`/g) || []).length;
        bCompleted += tCompleted;
        bTotal += tCompleted + tPending + tInProg;
      }
    }

    const pct = bTotal > 0 ? ((bCompleted / bTotal) * 100).toFixed(1) : '0.0';
    console.log(`  Batch ${b}: [${pct.padStart(5)}%] ${bCompleted.toString().padStart(2)}/${bTotal.toString().padStart(2)} TBs - ${def.name}`);
  }

  console.log(`------------------------------------------------------------------------`);
  console.log(`WAVE ARCHITECTURE:`);
  console.log(`  Wave 0: Foundational Barrier (Tickets 01-03: Cleanup, Errors, Core Vectors)`);
  console.log(`  Wave 1: Full 5-Batch Parallel Engine (Tickets 04-23: Ciphers, Morphology, Invariants)`);
  console.log(`  Wave 2: Unified Convergence (Ticket 24: CipherSDK, Public Seam E2E, Release Gate)`);
  console.log(`  Wave 3: Post-Convergence Fractal Deciphering (Ticket 25: Fractal Tzeruf Engine)`);
  console.log(`========================================================================\n`);
}

// --- Tracer Bullet Execution (Ralph + Caveman Loop) ---
async function executeTracerBullet(ticketSlug, cycleSlug, tbSlug) {
  const tbDir = join(TICKETS_DIR, ticketSlug, 'issues', cycleSlug, tbSlug);
  const ciPath = join(tbDir, 'ci.md');

  if (!existsSync(ciPath)) {
    console.warn(`   ⚠️ Warning: ci.md not found at ${ciPath}`);
    return false;
  }

  const key = `${ticketSlug}/${cycleSlug}/${tbSlug}`;
  const spineInfo = spineMap.get(key);
  const tbId = spineInfo ? spineInfo.tbId : 'TB-??';

  const client = await getDb();

  // Caveman Durable Resumption Check: If already verified with commit, skip!
  const existing = await client.execute({
    sql: "SELECT status, commit_hash FROM tracer_bullet_journal WHERE tb_id = ? AND status = 'VERIFIED'",
    args: [tbId]
  });
  if (existing.rows.length > 0) {
    console.log(`   ⏭️ [Caveman Journal] ${tbId} already VERIFIED (commit: ${existing.rows[0].commit_hash}). Skipping.`);
    updateSpineCheckbox(tbId, 'x');
    return true;
  }

  const ciContent = readFileSync(ciPath, 'utf8');
  const match = ciContent.match(/## 2\. CI Completion Definition of Done[\s\S]*?```bash\n([\s\S]*?)\n```/);
  const rawCommand = match ? match[1].trim() : null;

  if (isDryRun) {
    console.log(`   [DRY-RUN] Verified ${tbId} (${ticketSlug}): ${rawCommand || '(none)'}`);
    return true;
  }

  if (!rawCommand) {
    console.error(`   ❌ No Definition of Done command found in ${ciPath}`);
    updateSpineCheckbox(tbId, '!');
    return false;
  }

  // Normalize bun test paths: ensure ./ prefix so bun treats as filepath
  const command = rawCommand.replace(/bun test geometry\//g, 'bun test ./geometry/');

  // Extract test path
  const testFileMatch = command.match(/bun test\s+(\S+)/);
  const targetTestPath = testFileMatch ? testFileMatch[1].replace(/^\.\//, '') : null;

  // Check if test file exists on disk. If not, invoke OpenCode to implement it!
  if (targetTestPath && !existsSync(join(ROOT_DIR, targetTestPath))) {
    console.log(`\n🤖 [Auto-Implementer] Launching opencode agent for ${tbId} (${tbSlug})...`);
    const prompt = `Task: Implement ${tbId} in projects/matrix-sdk/tickets/${ticketSlug}/issues/${cycleSlug}/${tbSlug}/. Read context.md and plan.md in that folder. Author the required target files in geometry/src/: types, implementation, test, and index.ts. Run: ${command}. Ensure tests pass 100% green. Use Caveman compression.`;

    try {
      execSync(`opencode run --auto "${prompt.replace(/"/g, '\\"')}"`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
        timeout: 240000 // 4 minute timeout
      });
    } catch (agentErr) {
      console.warn(`   ⚠️ Agent execution warning: ${agentErr.message?.split('\n')[0]}`);
    }
  }

  console.log(`\n🎯 Executing Ralph + Caveman Loop: [${ticketSlug}] ➔ ${cycleSlug} ➔ ${tbSlug} (${tbId})`);
  updateSpineCheckbox(tbId, '~');

  // Journal start
  await client.execute({
    sql: `INSERT INTO tracer_bullet_journal (tb_id, ticket_slug, cycle_slug, tb_slug, status, command)
          VALUES (?, ?, ?, ?, 'RUNNING', ?)
          ON CONFLICT(tb_id) DO UPDATE SET status = 'RUNNING', command = ?`,
    args: [tbId, ticketSlug, cycleSlug, tbSlug, command, command]
  });

  const startTime = Date.now();
  let passed = false;
  let iterationsCount = 0;
  const maxIterations = 5; // Caveman budget ceiling

  // Ralph Continuous Autonomy Loop (up to 5 iterations)
  for (let iteration = 1; iteration <= maxIterations; iteration++) {
    iterationsCount = iteration;
    console.log(`   [Ralph Turn ${iteration}/${maxIterations}] $ ${command}`);
    try {
      execSync(command, { stdio: 'inherit', cwd: ROOT_DIR });
      passed = true;
      break;
    } catch (err) {
      console.warn(`   ⚠️ Turn ${iteration} failed. Injecting feedback for next turn...`);
      if (iteration < maxIterations) {
        // Run command to capture exact error diagnostics
        let errorDiag = "";
        try {
          execSync(command, { encoding: 'utf8', stdio: 'pipe', cwd: ROOT_DIR });
        } catch (execErr) {
          errorDiag = (execErr.stdout || "") + (execErr.stderr || "");
        }
        const shortError = errorDiag.split('\n').filter(l => l.includes('error') || l.includes('fail')).slice(0, 5).join('\n');
        console.log(`   🔧 Invoking opencode auto-repair with feedback:\n${shortError}`);
        try {
          const repairPrompt = `Fix the test/compile error in ${targetTestPath || tbDir}:\n${shortError}\nEnsure this command passes: ${command}\nMake surgical fixes. Use Caveman compression.`;
          execSync(`opencode run --auto "${repairPrompt.replace(/"/g, '\\"')}"`, {
            stdio: 'inherit',
            cwd: ROOT_DIR,
            timeout: 180000
          });
        } catch (repairErr) {
          console.warn(`   ⚠️ Repair turn finished.`);
        }
      } else {
        console.error(`   ❌ Caveman budget ceiling reached (${maxIterations} iterations). Halting.`);
        updateSpineCheckbox(tbId, '!');
        await client.execute({
          sql: `UPDATE tracer_bullet_journal 
                SET status = 'FAILED', iterations_count = ?, duration_ms = ? 
                WHERE tb_id = ?`,
          args: [iterationsCount, Date.now() - startTime, tbId]
        });
        return false;
      }
    }
  }

  if (passed) {
    const durationMs = Date.now() - startTime;
    console.log(`   ✅ PASSED: ${tbId} (${tbSlug}) in ${durationMs}ms`);
    updateSpineCheckbox(tbId, 'x');

    // Atomic Git Commit via caveman-commit format
    const commitMsg = `feat(sdk-${ticketSlug.replace(/^\d+-/, '')}): complete ${tbSlug} [CI PASSED]`;
    const commitHash = atomicGitCommit(commitMsg, tbDir);

    // Record Caveman Run Receipt
    const receipt = {
      tbId,
      ticketSlug,
      tbSlug,
      iterations: iterationsCount,
      durationMs,
      verified: true,
      commitHash,
      command
    };

    await client.execute({
      sql: `UPDATE tracer_bullet_journal 
            SET status = 'VERIFIED', iterations_count = ?, duration_ms = ?, commit_hash = ?, receipt_json = ? 
            WHERE tb_id = ?`,
      args: [iterationsCount, durationMs, commitHash || 'local', JSON.stringify(receipt), tbId]
    });

    console.log(`   🧾 [Caveman Receipt] ${tbId} verified: ${iterationsCount} turn(s), ${durationMs}ms.`);
    return true;
  }

  return false;
}

// --- Batch / Wave Runner ---
async function runSequentialTickets(tickets) {
  for (const ticket of tickets) {
    const issuesDir = join(TICKETS_DIR, ticket, 'issues');
    if (!existsSync(issuesDir)) continue;

    const cycles = readdirSync(issuesDir).filter(d => !d.startsWith('.')).sort();
    for (const cycle of cycles) {
      const cycleDir = join(issuesDir, cycle);
      const tbs = readdirSync(cycleDir).filter(d => d.startsWith('tb-')).sort();

      for (const tb of tbs) {
        await executeTracerBullet(ticket, cycle, tb);
      }
    }
  }
}

// --- Global Application Verification Gate ---
async function runGlobalApplicationVerification() {
  console.log(`\n========================================================================`);
  console.log(`🛡️ GLOBAL APPLICATION QUALITY GATE (Typecheck & Full Test Suite)`);
  console.log(`========================================================================`);

  console.log(`\n1️⃣  Running strict TypeScript check across monorepo...`);
  console.log(`    $ bun x tsc -p ./geometry/tsconfig.json --noEmit`);
  try {
    execSync('bun x tsc -p ./geometry/tsconfig.json --noEmit', { stdio: 'inherit', cwd: ROOT_DIR });
    console.log(`    ✅ TypeScript compilation passed (0 errors).`);
  } catch (err) {
    console.error(`    ❌ TypeScript compilation failed.`);
    throw err;
  }

  console.log(`\n2️⃣  Running full monorepo test suite across all subsystems...`);
  console.log(`    $ bun test ./geometry`);
  try {
    execSync('bun test ./geometry', { stdio: 'inherit', cwd: ROOT_DIR });
    console.log(`    ✅ Full test suite passed 100% green.`);
  } catch (err) {
    console.error(`    ❌ Test suite failure detected.`);
    throw err;
  }

  console.log(`\n3️⃣  Running DevEx & CI Standards Audit across all tracer bullet suites...`);
  console.log(`    $ bun scripts/audit-sdk-plans-devex.mjs`);
  try {
    execSync('bun scripts/audit-sdk-plans-devex.mjs', { stdio: 'inherit', cwd: ROOT_DIR });
    console.log(`    ✅ DevEx and CI standards audit 100% compliant.`);
  } catch (err) {
    console.error(`    ❌ DevEx audit failed.`);
    throw err;
  }

  console.log(`\n🎉 ALL GLOBAL CHECKS PASSED: 100% Green Monorepo Baseline Verified!\n`);
}

// --- Main CLI Dispatcher ---
async function main() {
  if (isStatusOnly) {
    await displayStatusDashboard();
    return;
  }

  if (isVerifyAll) {
    await runGlobalApplicationVerification();
    return;
  }

  if (!existsSync(TICKETS_DIR)) {
    console.error(`❌ Tickets directory not found at ${TICKETS_DIR}`);
    process.exit(1);
  }

  if (targetBatch) {
    const def = BATCH_DEFINITIONS[targetBatch];
    if (!def) {
      console.error(`❌ Invalid batch number: ${targetBatch}. Choose 1-6.`);
      process.exit(1);
    }
    console.log(`🚀 Starting Batch ${targetBatch}: ${def.name}`);
    await runSequentialTickets(def.tickets);
    return;
  }

  if (targetWave !== null) {
    const waveTickets = WAVE_DEFINITIONS[targetWave];
    if (!waveTickets) {
      console.error(`❌ Invalid wave number: ${targetWave}. Choose 0, 1, 2, or 3.`);
      process.exit(1);
    }
    console.log(`🚀 Starting Wave ${targetWave} (${waveTickets.length} tickets)`);
    await runSequentialTickets(waveTickets);
    return;
  }

  if (targetTicket) {
    console.log(`🚀 Starting Ticket: ${targetTicket}`);
    await runSequentialTickets([targetTicket]);
    return;
  }

  if (isAllParallel) {
    console.log(`🚀 Spawning 6 Parallel Workers across Batches 1 to 6...`);
    const workers = [];
    for (let b = 1; b <= 6; b++) {
      const p = spawn('node', ['scripts/run-parallel-implementation.mjs', '--batch', b.toString()], {
        cwd: ROOT_DIR,
        stdio: 'inherit'
      });
      workers.push(new Promise((res, rej) => {
        p.on('close', code => code === 0 ? res() : rej(new Error(`Worker ${b} exited with code ${code}`)));
      }));
    }
    await Promise.all(workers);
    console.log(`\n🎉 All 6 parallel workers finished!`);
    await displayStatusDashboard();
    return;
  }

  // Default: Dry-run or display help
  if (isDryRun) {
    await displayStatusDashboard();
    console.log(`Validating all 153 Tracer Bullet suites...`);
    for (let b = 1; b <= 6; b++) {
      await runSequentialTickets(BATCH_DEFINITIONS[b].tickets);
    }
    console.log(`\n✅ Dry-run validation complete. All suites resolved.`);
    return;
  }

  await displayStatusDashboard();
  console.log(`Please specify an execution flag:`);
  console.log(`  --wave <0-3>     Run a specific wave (0: Foundations, 1: Parallel, 2: SDK, 3: Fractal)`);
  console.log(`  --batch <1-6>    Run a specific batch`);
  console.log(`  --all-parallel   Run all 6 batches in parallel`);
  console.log(`  --verify-all     Run final full-app TypeScript check and tests across all subsystems`);
  console.log(`  --dry-run        Verify without executing`);
}

main().catch(err => {
  console.error('Fatal execution error:', err);
  releaseCommitMutex();
  process.exit(1);
});
