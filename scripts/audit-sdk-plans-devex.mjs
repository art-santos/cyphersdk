#!/usr/bin/env node
/**
 * Audit Tool: Verifies SDK Context and DevEx Standards Across All Plans
 * Usage:
 *   node scripts/audit-sdk-plans-devex.mjs
 */

import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const ROOT_DIR = resolve(process.cwd());
const TICKETS_DIR = join(ROOT_DIR, 'projects/matrix-sdk/tickets');

if (!existsSync(TICKETS_DIR)) {
  console.error(`❌ Tickets directory not found at ${TICKETS_DIR}`);
  process.exit(1);
}

let totalPlans = 0;
let compliantContext = 0;
let compliantPlan = 0;
let compliantCi = 0;
let fullyCompliant = 0;

const tickets = readdirSync(TICKETS_DIR).filter(d => !d.startsWith('.')).sort();

for (const ticket of tickets) {
  const issuesDir = join(TICKETS_DIR, ticket, 'issues');
  if (!existsSync(issuesDir)) continue;

  const cycles = readdirSync(issuesDir).filter(d => !d.startsWith('.')).sort();
  for (const cycle of cycles) {
    const cycleDir = join(issuesDir, cycle);
    const tbs = readdirSync(cycleDir).filter(d => d.startsWith('tb-')).sort();

    for (const tb of tbs) {
      totalPlans++;
      const tbPath = join(cycleDir, tb);
      const contextPath = join(tbPath, 'context.md');
      const planPath = join(tbPath, 'plan.md');
      const ciPath = join(tbPath, 'ci.md');

      let hasSdkContext = false;
      let hasDevEx = false;
      let hasBddCurry = false;
      let hasCiDone = false;

      if (existsSync(contextPath)) {
        const content = readFileSync(contextPath, 'utf8');
        hasSdkContext = /(@geometry\/matrix-sdk|SDK Architectural Context|50-step)/i.test(content);
        hasDevEx = /(Developer Experience|DevEx|Canonical Usage|Documentation Law)/i.test(content);
        if (hasSdkContext && hasDevEx) compliantContext++;
      }

      if (existsSync(planPath)) {
        const content = readFileSync(planPath, 'utf8');
        hasBddCurry = /(BDD|bdd-specification)/i.test(content) && /(Curry-Howard|curry-howard)/i.test(content);
        if (hasBddCurry) compliantPlan++;
      }

      if (existsSync(ciPath)) {
        const content = readFileSync(ciPath, 'utf8');
        hasCiDone = /## 2\. CI Completion Definition of Done/i.test(content);
        if (hasCiDone) compliantCi++;
      }

      if (hasSdkContext && hasDevEx && hasBddCurry && hasCiDone) {
        fullyCompliant++;
      } else {
        // Log non-compliant
        // console.log(`Pending update: [${ticket}] -> ${cycle}`);
      }
    }
  }
}

console.log(`\n===============================================================`);
console.log(`📊 SDK Context & DevEx Audit Results:`);
console.log(`===============================================================`);
console.log(`Total Tracer Bullet Suites: ${totalPlans}`);
console.log(`Suites with SDK Context & DevEx in context.md: ${compliantContext}/${totalPlans} (${((compliantContext / totalPlans) * 100).toFixed(1)}%)`);
console.log(`Suites with BDD & Curry-Howard in plan.md:    ${compliantPlan}/${totalPlans} (${((compliantPlan / totalPlans) * 100).toFixed(1)}%)`);
console.log(`Suites with Automated CI Gate in ci.md:       ${compliantCi}/${totalPlans} (${((compliantCi / totalPlans) * 100).toFixed(1)}%)`);
console.log(`---------------------------------------------------------------`);
console.log(`Fully Compliant Tri-Artifact Suites:          ${fullyCompliant}/${totalPlans} (${((fullyCompliant / totalPlans) * 100).toFixed(1)}%)`);
console.log(`===============================================================\n`);
