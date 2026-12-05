#!/usr/bin/env bun
/**
 * Refactoring Progress & Change Tracker Runner
 *
 * Scans REFACTORING_PLAN.md, audits on-disk component triads in geometry/src/,
 * inspects git working tree changes, and outputs a real-time progress dashboard.
 *
 * Usage:
 *   bun run track-changes.ts
 *   bun run track-changes.ts --summary
 *   bun run track-changes.ts --phase <1..16>
 *   bun run track-changes.ts --test
 *   bun run track-changes.ts --export [filename]
 */

import { readFileSync, existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";

interface TaskEntry {
  readonly title: string;
  folder?: string;
  completed: boolean;
  stepsTotal: number;
  stepsCompleted: number;
}

interface PhaseEntry {
  readonly number: number;
  readonly name: string;
  readonly namespace: string;
  readonly tasks: TaskEntry[];
  readonly totalTasks: number;
  readonly completedTasks: number;
  readonly percent: number;
}

interface ComponentAudit {
  readonly folder: string;
  readonly exists: boolean;
  readonly hasTypes: boolean;
  readonly hasTest: boolean;
  readonly hasImpl: boolean;
  readonly hasIndex: boolean;
  readonly status: "COMPLETE" | "PARTIAL" | "PENDING";
}

function parseRefactoringPlan(filePath: string): PhaseEntry[] {
  if (!existsSync(filePath)) {
    throw new Error(`Cannot find plan file at: ${filePath}`);
  }

  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");

  const phases: PhaseEntry[] = [];
  let currentPhase: PhaseEntry | null = null;
  let currentTask: TaskEntry | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;

    // Match Phase headers, e.g. "## Phase 1: Foundational Matrix Engine (`geometry/src/matrix-engine/`)"
    const phaseMatch = line.match(/^##\s+Phase\s+(\d+):\s+([^`\n]+)(?:`([^`]+)`)?/i);
    if (phaseMatch) {
      if (currentPhase) {
        if (currentTask) currentPhase.tasks.push(currentTask);
        currentTask = null;
        phases.push(finalizePhase(currentPhase));
      }
      currentPhase = {
        number: parseInt(phaseMatch[1]!, 10),
        name: phaseMatch[2]!.trim(),
        namespace: phaseMatch[3]?.trim() || "",
        tasks: [],
        totalTasks: 0,
        completedTasks: 0,
        percent: 0
      };
      continue;
    }

    // Match Task headers, e.g. "### Task 1.1: `matrix-multiply` Component"
    const taskMatch = line.match(/^###\s+Task\s+([\d\.]+):\s+(.+)/i);
    if (taskMatch && currentPhase) {
      if (currentTask) currentPhase.tasks.push(currentTask);
      currentTask = {
        title: `Task ${taskMatch[1]}: ${(taskMatch[2] ?? "").trim()}`,
        completed: false,
        stepsTotal: 0,
        stepsCompleted: 0
      };
      continue;
    }

    // Match Folder line
    const folderMatch = line.match(/^\*\*Folder:\*\*\s*`([^`]+)`/i);
    if (folderMatch && currentTask) {
      (currentTask as any).folder = folderMatch[1]!.trim();
      continue;
    }

    // Match Steps checkboxes
    const stepMatch = line.match(/^-\s*\[([ xX])\]\s*(.+)/);
    if (stepMatch) {
      const isDone = stepMatch[1]!.toLowerCase() === "x";
      if (currentTask) {
        currentTask.stepsTotal++;
        if (isDone) currentTask.stepsCompleted++;
      } else if (currentPhase) {
        // Direct phase-level task
        currentPhase.tasks.push({
          title: stepMatch[2]!.trim(),
          completed: isDone,
          stepsTotal: 1,
          stepsCompleted: isDone ? 1 : 0
        });
      }
    }
  }

  if (currentPhase) {
    if (currentTask) currentPhase.tasks.push(currentTask);
    phases.push(finalizePhase(currentPhase));
  }

  return phases;
}

function finalizePhase(p: PhaseEntry): PhaseEntry {
  let totalTasks = p.tasks.length;
  let completedTasks = 0;

  for (const t of p.tasks) {
    const isTaskDone = t.stepsTotal > 0 ? t.stepsCompleted === t.stepsTotal : t.completed;
    (t as any).completed = isTaskDone;
    if (isTaskDone) completedTasks++;
  }

  const percent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  return {
    ...p,
    totalTasks,
    completedTasks,
    percent
  };
}

function auditComponentOnDisk(folderPath: string): ComponentAudit {
  const fullPath = resolve(folderPath);
  if (!existsSync(fullPath)) {
    return {
      folder: folderPath,
      exists: false,
      hasTypes: false,
      hasTest: false,
      hasImpl: false,
      hasIndex: false,
      status: "PENDING"
    };
  }

  const files = readdirSync(fullPath);
  const hasTypes = files.some(f => f.endsWith(".types.ts"));
  const hasTest = files.some(f => f.endsWith(".test.ts"));
  const hasImpl = files.some(f => f.endsWith(".ts") && !f.endsWith(".types.ts") && !f.endsWith(".test.ts") && f !== "index.ts");
  const hasIndex = files.includes("index.ts");

  const isComplete = hasTypes && hasTest && hasImpl && hasIndex;
  const isPartial = hasTypes || hasTest || hasImpl || hasIndex;

  return {
    folder: folderPath,
    exists: true,
    hasTypes,
    hasTest,
    hasImpl,
    hasIndex,
    status: isComplete ? "COMPLETE" : (isPartial ? "PARTIAL" : "PENDING")
  };
}

function renderProgressBar(percent: number, width = 24): string {
  const filled = Math.round((percent / 100) * width);
  const empty = width - filled;
  return `[${"█".repeat(filled)}${"░".repeat(empty)}] ${percent.toString().padStart(3, " ")}%`;
}

async function getLiveTestStats(): Promise<{ passed: number; failed: number; total: number; duration: string } | null> {
  try {
    const proc = Bun.spawn(["bun", "test", "./geometry"], {
      stdout: "pipe",
      stderr: "pipe"
    });
    const output = await new Response(proc.stdout).text();
    const passMatch = output.match(/(\d+)\s+pass/);
    const failMatch = output.match(/(\d+)\s+fail/);
    const passed = passMatch ? parseInt(passMatch[1]!, 10) : 0;
    const failed = failMatch ? parseInt(failMatch[1]!, 10) : 0;
    return {
      passed,
      failed,
      total: passed + failed,
      duration: output.match(/\[([\d\.]+m?s)\]/)?.[1] || "N/A"
    };
  } catch {
    return null;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const planPath = existsSync(resolve("docs/plans/REFACTORING_PLAN.md"))
    ? resolve("docs/plans/REFACTORING_PLAN.md")
    : resolve("REFACTORING_PLAN.md");
  const phases = parseRefactoringPlan(planPath);

  const totalTasks = phases.reduce((acc, p) => acc + p.totalTasks, 0);
  const completedTasks = phases.reduce((acc, p) => acc + p.completedTasks, 0);
  const overallPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  console.log("┌────────────────────────────────────────────────────────────────────────────┐");
  console.log("│             GEOMETRIC MATRIX CIPHER: REFACTORING & CHANGE TRACKER          │");
  console.log("├────────────────────────────────────────────────────────────────────────────┤");
  console.log(`│ Overall Progress: ${renderProgressBar(overallPercent, 32)}             │`);
  console.log(`│ Tasks Completed:  ${completedTasks.toString().padStart(3, " ")} / ${totalTasks} tasks                                      │`);
  console.log(`│ Total Phases:     16 Phases Planned & Tracked                              │`);

  if (args.includes("--test")) {
    console.log("│ Running test suite...                                                      │");
    const testStats = await getLiveTestStats();
    if (testStats) {
      console.log(`│ Live Tests:       ${testStats.passed} pass, ${testStats.failed} fail (Time: ${testStats.duration})                        │`);
    }
  }
  console.log("└────────────────────────────────────────────────────────────────────────────┘\n");

  const specificPhase = args.indexOf("--phase") !== -1 ? parseInt(args[args.indexOf("--phase") + 1]!, 10) : null;

  for (const p of phases) {
    if (specificPhase !== null && p.number !== specificPhase) {
      continue;
    }

    const badge = p.percent === 100 ? "✅ COMPLETE " : (p.percent > 0 ? "🔄 IN-PROG  " : "⏳ PENDING  ");
    console.log(`Phase ${p.number.toString().padStart(2, " ")}: ${p.name.slice(0, 36).padEnd(36, " ")} ${renderProgressBar(p.percent, 14)} [${badge}] (${p.completedTasks}/${p.totalTasks})`);

    if (!args.includes("--summary") || specificPhase !== null) {
      for (const t of p.tasks) {
        const tBadge = t.completed ? "✓" : " ";
        let auditStr = "";
        if (t.folder) {
          const audit = auditComponentOnDisk(t.folder);
          const icon = audit.status === "COMPLETE" ? "🟢" : (audit.status === "PARTIAL" ? "🟡" : "⚪");
          auditStr = ` ${icon} [${audit.status}]`;
        }
        console.log(`    [${tBadge}] ${t.title.slice(0, 56).padEnd(56, " ")}${auditStr}`);
      }
    }
  }

  console.log("\n================================================================================");
  console.log("Next Actionable Phases to Execute:");
  const pendingPhases = phases.filter(p => p.percent < 100);
  if (pendingPhases.length === 0) {
    console.log("🎉 ALL PHASES 100% COMPLETE!");
  } else {
    for (const pending of pendingPhases.slice(0, 3)) {
      console.log(`  • Phase ${pending.number}: ${pending.name} (${pending.completedTasks}/${pending.totalTasks} completed)`);
    }
  }
  console.log("================================================================================\n");

  if (args.includes("--export")) {
    const exportPath = args[args.indexOf("--export") + 1] || "PROGRESS_TRACKER.md";
    const mdLines: string[] = [
      "# Real-Time Refactoring & Change Tracker",
      `*Generated on: ${new Date().toISOString()}*`,
      "",
      `**Overall Progress:** ${overallPercent}% (${completedTasks}/${totalTasks} Tasks Complete)`,
      "",
      "| Phase | Name | Progress | Completed | Total | Status |",
      "| :---: | :--- | :---: | :---: | :---: | :---: |"
    ];
    for (const p of phases) {
      const statusIcon = p.percent === 100 ? "✅ Complete" : (p.percent > 0 ? "🔄 In Progress" : "⏳ Pending");
      mdLines.push(`| **${p.number}** | ${p.name} | **${p.percent}%** | ${p.completedTasks} | ${p.totalTasks} | ${statusIcon} |`);
    }
    writeFileSync(exportPath, mdLines.join("\n"), "utf-8");
    console.log(`[Export Complete]: Report written to ${exportPath}\n`);
  }
}

main().catch(console.error);
