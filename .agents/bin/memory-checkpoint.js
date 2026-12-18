const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { fileURLToPath } = require('url');

const WRITE_TOOLS = new Set([
  'write_file',
  'edit_file',
  'replace_file_content',
  'multi_replace_file_content',
  'create_file'
]);

const IGNORED_DIRS = new Set([
  'node_modules', '.git', '.agents', 'dist', 'build', '.next', '.vercel', '.nuxt', 'coverage'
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
    if (fs.existsSync(path.join(resolved, '.agents', 'memory', 'state.json'))) {
      return resolved;
    }
  } catch (e) {}

  return fallback;
}

function unwrapArgString(val) {
  if (!val || typeof val !== 'string') return '';
  let s = val.trim();
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    try {
      const parsed = JSON.parse(s);
      if (typeof parsed === 'string') s = parsed;
    } catch (e) {
      s = s.slice(1, -1);
    }
  }
  return s;
}

function normalizePath(p) {
  const clean = unwrapArgString(p);
  if (!clean) return '';
  const resolved = path.resolve(clean).replace(/\\/g, '/');
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function isProjectSourceFile(filePath, projectRoot) {
  const normFile = normalizePath(filePath);
  const normRoot = normalizePath(projectRoot);
  if (!normFile || !normFile.startsWith(normRoot)) return false;

  const rel = normFile.slice(normRoot.length).replace(/^\/+/, '');
  if (!rel) return false;
  if (rel.startsWith('.agents/') || rel.startsWith('.agents.backup')) return false;
  if (rel.startsWith('node_modules/') || rel.startsWith('.git/')) return false;
  return true;
}

function isStateJsonFile(filePath, stateJsonPath) {
  return normalizePath(filePath) === normalizePath(stateJsonPath);
}

function analyzeCurrentTurnFromTranscript(transcriptPath, projectRoot, stateJsonPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return null;

  try {
    const stat = fs.statSync(transcriptPath);
    const readSize = Math.min(stat.size, 128 * 1024);
    const fd = fs.openSync(transcriptPath, 'r');
    const buffer = Buffer.alloc(readSize);
    fs.readSync(fd, buffer, 0, readSize, stat.size - readSize);
    fs.closeSync(fd);

    const text = buffer.toString('utf8');
    const lines = text.split('\n').filter(Boolean);
    const steps = [];
    for (const line of lines) {
      try {
        steps.push(JSON.parse(line));
      } catch (e) {
        // Ignore partial first line when reading from offset
      }
    }

    if (steps.length === 0) return null;

    let lastUserIdx = -1;
    for (let i = steps.length - 1; i >= 0; i--) {
      if (steps[i].type === 'USER_INPUT') {
        lastUserIdx = i;
        break;
      }
    }

    const turnSteps = lastUserIdx >= 0 ? steps.slice(lastUserIdx) : steps.slice(-20);
    const turnStartMs = (lastUserIdx >= 0 && steps[lastUserIdx].created_at)
      ? Date.parse(steps[lastUserIdx].created_at)
      : 0;

    let editedProjectFiles = false;
    let updatedStateJson = false;

    for (const step of turnSteps) {
      if (!Array.isArray(step.tool_calls)) continue;
      for (const tc of step.tool_calls) {
        const toolName = tc.name || '';
        const args = tc.args || tc.arguments || {};

        if (WRITE_TOOLS.has(toolName)) {
          const targetPath = args.Path || args.TargetFile || args.path || args.file || '';
          if (isStateJsonFile(targetPath, stateJsonPath)) {
            updatedStateJson = true;
          } else if (isProjectSourceFile(targetPath, projectRoot)) {
            editedProjectFiles = true;
          }
        }
      }
    }

    if (!updatedStateJson && turnStartMs > 0 && fs.existsSync(stateJsonPath)) {
      const stateMtimeMs = fs.statSync(stateJsonPath).mtimeMs;
      if (stateMtimeMs >= turnStartMs) {
        updatedStateJson = true;
      }
    }

    return { editedProjectFiles, updatedStateJson };
  } catch (e) {
    return null;
  }
}

function getLatestSourceMtimeMs(projectRoot) {
  let latestMs = 0;

  function walk(dir, depth) {
    if (depth > 4) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      return;
    }

    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name) && !entry.name.startsWith('.')) {
          walk(path.join(dir, entry.name), depth + 1);
        }
      } else if (entry.isFile()) {
        if (/\.(ts|tsx|js|jsx|py|sql|prisma|css|html|json)$/.test(entry.name)) {
          try {
            const mtime = fs.statSync(path.join(dir, entry.name)).mtimeMs;
            if (mtime > latestMs) latestMs = mtime;
          } catch (e) {}
        }
      }
    }
  }

  walk(projectRoot, 0);
  return latestMs;
}

function hasAlreadyReminded(conversationId, keyMs) {
  if (!conversationId) return false;
  try {
    const hash = crypto.createHash('sha1').update(String(conversationId)).digest('hex').slice(0, 12);
    const markerPath = path.join(os.tmpdir(), `exo_ckpt_${hash}.json`);
    if (fs.existsSync(markerPath)) {
      const prev = JSON.parse(fs.readFileSync(markerPath, 'utf8'));
      if (prev.keyMs === keyMs) return true;
    }
    fs.writeFileSync(markerPath, JSON.stringify({ keyMs, at: Date.now() }), 'utf8');
  } catch (e) {}
  return false;
}

function allowStop() {
  process.stdout.write(JSON.stringify({}));
}

function main() {
  const payload = readStdinJson();

  // Only check on normal model completion; never block errors, cancellations, or forced limits
  if (payload.terminationReason && payload.terminationReason !== 'NO_TOOL_CALL') {
    allowStop();
    return;
  }

  // Prevent infinite loop if a Stop hook already forced continuation in this turn
  if (payload.continuationActive === true) {
    allowStop();
    return;
  }

  const projectRoot = resolveProjectRoot(payload);
  const stateJsonPath = path.join(projectRoot, '.agents', 'memory', 'state.json');
  if (!fs.existsSync(stateJsonPath)) {
    allowStop();
    return;
  }

  const transcriptAnalysis = analyzeCurrentTurnFromTranscript(
    payload.transcriptPath,
    projectRoot,
    stateJsonPath
  );

  let needsCheckpoint = false;
  let markerKey = 0;

  if (transcriptAnalysis) {
    if (transcriptAnalysis.editedProjectFiles && !transcriptAnalysis.updatedStateJson) {
      needsCheckpoint = true;
      markerKey = Math.floor(fs.statSync(stateJsonPath).mtimeMs);
    }
  } else {
    const stateMtimeMs = fs.statSync(stateJsonPath).mtimeMs;
    const latestSourceMtimeMs = getLatestSourceMtimeMs(projectRoot);
    const recentlyEdited = (Date.now() - latestSourceMtimeMs) < 3 * 60 * 1000;
    if (recentlyEdited && latestSourceMtimeMs > stateMtimeMs + 5000) {
      needsCheckpoint = true;
      markerKey = Math.floor(latestSourceMtimeMs);
    }
  }

  if (!needsCheckpoint) {
    allowStop();
    return;
  }

  if (hasAlreadyReminded(payload.conversationId, markerKey)) {
    allowStop();
    return;
  }

  const response = {
    decision: 'continue',
    reason: '[Exo Advance Memory Checkpoint] Modificaste archivos del proyecto en este turno sin actualizar `.agents/memory/state.json`. Antes de cerrar, valida tus cambios con `node .agents/bin/verify.js` (si aplica), indexa con `node .agents/bin/scan.js` si hubo cambios estructurales y actualiza `.agents/memory/state.json` (milestones/in_progress/decisions/session_notes) para conservar la memoria entre conversaciones.'
  };

  process.stdout.write(JSON.stringify(response));
}

try {
  main();
} catch (e) {
  allowStop();
}
