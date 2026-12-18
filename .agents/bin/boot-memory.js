const fs = require('fs');
const path = require('path');
const { fileURLToPath } = require('url');

const CORE_INVARIANT_KEYS = new Set([
  'transparency_golden_rule',
  'token_discipline',
  'architecture_immunity',
  'type_integrity',
  'ui_freeze_fidelity',
  'zero_assumptions',
  'infosec_guard',
  'qa_gate',
  'objective_technical_dissent',
  'english_first_i18n',
  'adversarial_property_testing',
  'secret_vault_gate'
]);

const CORE_ANTIDOTE_IDS = new Set([
  'ANT-001', 'ANT-002', 'ANT-003', 'ANT-004', 'ANT-005', 'ANT-006'
]);

function readStdinJson() {
  try {
    if (process.stdin.isTTY) return {};
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function resolveProjectRoot(payload) {
  const fallback = path.resolve(__dirname, '..', '..');
  const candidate = (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) || payload.cwd;
  if (!candidate || typeof candidate !== 'string') return fallback;

  try {
    const resolved = candidate.startsWith('file://') ? fileURLToPath(candidate) : path.resolve(candidate);
    if (fs.existsSync(path.join(resolved, '.agents', 'memory'))) {
      return resolved;
    }
  } catch (e) {}

  return fallback;
}

function safeReadJson(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    return null;
  }
}

function formatMilestone(m) {
  const id = m.id || 'M?';
  const label = m.title || m.description || m.name || 'Unnamed milestone';
  const status = m.status || 'UNKNOWN';
  return `- [${id}] (${status}) ${label}`;
}

function main() {
  const payload = readStdinJson();
  const projectRoot = resolveProjectRoot(payload);
  const memoryDir = path.join(projectRoot, '.agents', 'memory');

  const state = safeReadJson(path.join(memoryDir, 'state.json'));
  const invariants = safeReadJson(path.join(memoryDir, 'invariants.json'));
  const antidotes = safeReadJson(path.join(memoryDir, 'antidotes.json'));

  if (!state && !invariants && !antidotes) {
    process.stdout.write(JSON.stringify({ injectSteps: [] }));
    return;
  }

  const lines = [];
  const stateRoot = (state && (state.current_state || state)) || {};
  const projectName = stateRoot.project || path.basename(projectRoot);

  lines.push(`[EXO ADVANCE PERSISTENT MEMORY BOOT — ${projectName}]`);
  if (stateRoot.domain) lines.push(`Domain: ${stateRoot.domain}`);
  if (stateRoot.updated_at) lines.push(`Last Memory Update: ${stateRoot.updated_at}`);

  const milestones = Array.isArray(stateRoot.milestones)
    ? stateRoot.milestones
    : (Array.isArray(stateRoot.recent_milestones) ? stateRoot.recent_milestones : []);

  if (milestones.length > 0) {
    const recentMilestones = milestones.slice(-5);
    lines.push(`Recent Milestones (${recentMilestones.length}/${milestones.length}):`);
    for (const m of recentMilestones) lines.push(formatMilestone(m));
  }

  if (Array.isArray(stateRoot.in_progress) && stateRoot.in_progress.length > 0) {
    lines.push(`In Progress: ${stateRoot.in_progress.join(' | ')}`);
  }

  const priorities = Array.isArray(stateRoot.priorities)
    ? stateRoot.priorities
    : (Array.isArray(stateRoot.next_priorities) ? stateRoot.next_priorities : []);
  if (priorities.length > 0) {
    lines.push('Active Priorities:');
    for (const p of priorities.slice(0, 5)) lines.push(`- ${p}`);
  }

  if (Array.isArray(stateRoot.decisions) && stateRoot.decisions.length > 0) {
    const recentDecisions = stateRoot.decisions.slice(-4);
    lines.push(`Key Decisions (${recentDecisions.length}/${stateRoot.decisions.length}):`);
    for (const d of recentDecisions) {
      lines.push(`- [${d.id || 'DEC'}] ${d.title || ''}${d.impact ? ` -> ${d.impact}` : ''}`);
    }
  }

  if (stateRoot.session_notes) {
    lines.push(`Last Session Notes: ${stateRoot.session_notes}`);
  }

  // Inject custom domain invariants beyond the standard 11 kit rules
  const invMap = (invariants && (invariants.invariants || invariants.project_invariants)) || {};
  const customInvKeys = Object.keys(invMap).filter(k => !CORE_INVARIANT_KEYS.has(k));
  if (customInvKeys.length > 0) {
    lines.push('Custom Domain Invariants:');
    for (const k of customInvKeys.slice(0, 6)) {
      const val = typeof invMap[k] === 'object' && invMap[k].rule ? invMap[k].rule : invMap[k];
      lines.push(`- ${k}: ${val}`);
    }
  }

  // Inject project-specific learned antidotes (beyond core ANT-001..006)
  const antList = (antidotes && Array.isArray(antidotes.antidotes)) ? antidotes.antidotes : [];
  const customAntidotes = antList.filter(a => a && a.id && !CORE_ANTIDOTE_IDS.has(a.id));
  if (customAntidotes.length > 0) {
    lines.push(`Project Antidotes (${customAntidotes.length} learned):`);
    for (const a of customAntidotes.slice(-4)) {
      lines.push(`- [${a.id}] ${a.symptom} => Fix: ${a.antidote}`);
    }
  }

  const skeletonPath = path.join(memoryDir, 'skeleton.compact');
  const dbPath = path.join(memoryDir, 'db-schema.compact');
  const skelKb = fs.existsSync(skeletonPath) ? (fs.statSync(skeletonPath).size / 1024).toFixed(1) : '0';
  const dbLines = fs.existsSync(dbPath) ? fs.readFileSync(dbPath, 'utf8').trim().split('\n').length : 0;
  lines.push(`L0 Indexes Ready: .agents/memory/skeleton.compact (${skelKb} KB), db-schema.compact (${dbLines} lines).`);
  lines.push('Protocol Reminder: Consult skeleton.compact before reading large files, run `node .agents/bin/verify.js` before finalizing code edits, and persist milestones/decisions into `.agents/memory/state.json`.');

  const output = {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: lines.join('\n')
        }
      }
    ]
  };

  process.stdout.write(JSON.stringify(output));
}

try {
  main();
} catch (e) {
  process.stdout.write(JSON.stringify({ injectSteps: [] }));
}
