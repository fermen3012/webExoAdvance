const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { fileURLToPath } = require('url');

const DEFAULT_TTL_MINUTES = 10;
const MAX_TTL_MINUTES = 60;

const FILE_TOOLS = new Set([
  'read_file',
  'view_file',
  'write_file',
  'write_to_file',
  'edit_file',
  'replace_file_content',
  'multi_replace_file_content',
  'create_file',
  'grep_search'
]);

const SAFE_ENV_EXAMPLES = /\.(example|sample|template)$/i;

const SENSITIVE_BASENAME_PATTERNS = [
  /^\.env($|\.)/i,
  /\.(pem|key|p12|pfx|jks|keystore)$/i,
  /^id_(rsa|ed25519|ecdsa|dsa)(\.pub)?$/i,
  /^\.secret-vault\.json$/i,
  /^vault\.json$/i,
  /service[-_]?account.*\.json$/i,
  /secrets?\.(json|ya?ml|toml|env|txt)$/i,
  /credentials?\.(json|ya?ml|toml|env|txt)$/i,
  /^\.npmrc$/i,
  /^\.pypirc$/i
];

const SENSITIVE_PATH_SEGMENTS = [
  /(^|\/)\.exo-security(\/|$)/i,
  /(^|\/)\.secrets(\/|$)/i
];

const SENSITIVE_COMMAND_PATTERNS = [
  /\bsecret-guard\.js\b.*\b(set-pin|unlock)\b/i,
  /exo_vault_session_/i,
  /\.exo-security/i,
  /\.secret-vault\.json/i,
  /\b(printenv|Get-ChildItem\s+Env:|dir\s+Env:|ls\s+Env:|gci\s+Env:)\b/i,
  /\$env:[A-Za-z0-9_]*(KEY|SECRET|TOKEN|PASS|PASSWORD|CREDENTIAL|AUTH|DSN|DATABASE_URL)/i,
  /\bprocess\.env(\.|\[|\b)/i,
  /(^|[;&|\s])(cat|type|gc|get-content|more|less|head|tail|sed|awk|grep|rg|findstr|select-string|node|python|python3|powershell|pwsh|cp|copy|move|mv)\b[^\n]*(\.env\b(?!\.(example|sample|template))|\.pem\b|\.key\b|\.p12\b|\.pfx\b|id_rsa|id_ed25519|service[-_]?account)/i
];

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

function resolveProjectRoot(payload = {}) {
  const fallback = path.resolve(__dirname, '..', '..');
  const candidate = (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) || payload.cwd;
  if (!candidate || typeof candidate !== 'string') return fallback;

  try {
    const resolved = candidate.startsWith('file://') ? fileURLToPath(candidate) : path.resolve(candidate);
    if (fs.existsSync(path.join(resolved, '.agents'))) {
      return resolved;
    }
  } catch (e) {}

  return fallback;
}

function getGlobalVaultPath() {
  return path.join(os.homedir(), '.exo-security', 'vault.json');
}

function getLocalVaultPath(projectRoot) {
  return path.join(projectRoot, '.agents', '.secret-vault.json');
}

function getVaultPath(projectRoot) {
  const localPath = getLocalVaultPath(projectRoot);
  if (fs.existsSync(localPath)) return localPath;
  return getGlobalVaultPath();
}

function getSessionPath(projectRoot) {
  const normalized = path.resolve(projectRoot).replace(/\\/g, '/').toLowerCase();
  const hash = crypto.createHash('sha1').update(normalized).digest('hex').slice(0, 16);
  return path.join(os.tmpdir(), `exo_vault_session_${hash}.json`);
}

function hashPin(pin, saltHex = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(pin), saltHex, 64, { N: 16384, r: 8, p: 1 });
  return {
    algorithm: 'scrypt',
    salt: saltHex,
    hash: derived.toString('hex')
  };
}

function verifyPinAgainstVault(pin, vaultObj) {
  if (!vaultObj || vaultObj.algorithm !== 'scrypt' || !vaultObj.salt || !vaultObj.hash) {
    return false;
  }
  const candidate = crypto.scryptSync(String(pin), vaultObj.salt, 64, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(vaultObj.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function getVaultFingerprint(vaultObj) {
  return crypto
    .createHash('sha256')
    .update(`${vaultObj.salt}:${vaultObj.hash}`)
    .digest('hex')
    .slice(0, 24);
}

function readVault(projectRoot) {
  const vaultPath = getVaultPath(projectRoot);
  if (!fs.existsSync(vaultPath)) return { exists: false, vaultPath, vault: null };
  try {
    const vault = JSON.parse(fs.readFileSync(vaultPath, 'utf8'));
    return { exists: true, vaultPath, vault };
  } catch (e) {
    return { exists: false, vaultPath, vault: null };
  }
}

function createUnlockSession(projectRoot, vaultObj, ttlMinutes = DEFAULT_TTL_MINUTES) {
  const safeTtl = Math.max(1, Math.min(MAX_TTL_MINUTES, Number(ttlMinutes) || DEFAULT_TTL_MINUTES));
  const sessionPath = getSessionPath(projectRoot);
  const now = Date.now();
  const sessionData = {
    projectRoot: path.resolve(projectRoot),
    vaultFingerprint: getVaultFingerprint(vaultObj),
    unlockedAt: now,
    expiresAt: now + safeTtl * 60 * 1000
  };
  fs.writeFileSync(sessionPath, JSON.stringify(sessionData, null, 2), { encoding: 'utf8', mode: 0o600 });
  return sessionData;
}

function getActiveSession(projectRoot) {
  const { exists, vault } = readVault(projectRoot);
  if (!exists || !vault) return null;

  const sessionPath = getSessionPath(projectRoot);
  if (!fs.existsSync(sessionPath)) return null;

  try {
    const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8'));
    if (!session || typeof session.expiresAt !== 'number') return null;
    if (Date.now() > session.expiresAt) {
      try { fs.unlinkSync(sessionPath); } catch (e) {}
      return null;
    }
    if (session.vaultFingerprint !== getVaultFingerprint(vault)) {
      return null;
    }
    return session;
  } catch (e) {
    return null;
  }
}

function revokeSession(projectRoot) {
  const sessionPath = getSessionPath(projectRoot);
  if (fs.existsSync(sessionPath)) {
    fs.unlinkSync(sessionPath);
    return true;
  }
  return false;
}

function isSensitivePath(rawTarget) {
  const clean = unwrapArgString(rawTarget);
  if (!clean) return false;

  const normalized = clean.replace(/\\/g, '/');
  const baseName = path.posix.basename(normalized);

  if (SAFE_ENV_EXAMPLES.test(baseName)) return false;

  for (const segRegex of SENSITIVE_PATH_SEGMENTS) {
    if (segRegex.test(normalized)) return true;
  }

  for (const pat of SENSITIVE_BASENAME_PATTERNS) {
    if (pat.test(baseName)) return true;
  }

  return false;
}

function isSensitiveCommand(rawCmd) {
  const cmd = unwrapArgString(rawCmd);
  if (!cmd) return false;

  for (const pat of SENSITIVE_COMMAND_PATTERNS) {
    if (pat.test(cmd)) return true;
  }

  return false;
}

function extractTargetPaths(args = {}) {
  const candidates = [
    args.Path,
    args.AbsolutePath,
    args.TargetFile,
    args.SearchPath,
    args.path,
    args.file
  ];
  return candidates.map(unwrapArgString).filter(Boolean);
}

function evaluatePreToolUse(payload = {}) {
  const toolCall = payload.toolCall || {};
  const toolName = String(toolCall.name || '').toLowerCase();
  const args = toolCall.args || {};
  const projectRoot = resolveProjectRoot(payload);

  let triggered = false;
  let targetSummary = '';

  if (FILE_TOOLS.has(toolName)) {
    const paths = extractTargetPaths(args);
    const matched = paths.find(p => isSensitivePath(p));
    if (matched) {
      triggered = true;
      targetSummary = path.basename(matched.replace(/\\/g, '/'));
    }
  } else if (toolName === 'run_command') {
    const cmd = unwrapArgString(args.CommandLine || args.command || '');
    if (isSensitiveCommand(cmd)) {
      triggered = true;
      targetSummary = 'comando sobre secretos/variables de entorno';
    }
  }

  if (!triggered) {
    return { decision: 'allow' };
  }

  // Never allow AI run_command to inspect ~/.exo-security, .secret-vault.json, or run unlock/set-pin
  if (toolName === 'run_command') {
    const cmd = unwrapArgString(args.CommandLine || args.command || '');
    if (/\bsecret-guard\.js\b.*\b(set-pin|unlock)\b/i.test(cmd) || /exo_vault_session_/i.test(cmd) || /\.exo-security/i.test(cmd) || /\.secret-vault\.json/i.test(cmd)) {
      return {
        decision: 'deny',
        reason: '[Exo Secret Guard] Por seguridad, el agente no puede ejecutar `set-pin`/`unlock` ni acceder al almacenamiento de hashes. El usuario debe ejecutar `node .agents/bin/secret-guard.js unlock` manualmente en su propia terminal.'
      };
    }
  }

  if (FILE_TOOLS.has(toolName)) {
    const paths = extractTargetPaths(args);
    if (paths.some(p => /(^|[\\/])(\.exo-security[\\/]|\.secret-vault\.json$|vault\.json$)/i.test(p))) {
      return {
        decision: 'deny',
        reason: '[Exo Secret Guard] Lectura/escritura directa del almacén de hashes bloqueada de forma permanente.'
      };
    }
  }

  const { exists } = readVault(projectRoot);
  if (!exists) {
    return {
      decision: 'deny',
      reason: `[Exo Secret Guard] Acceso bloqueado a "${targetSummary}". Primero configura tu clave maestra ejecutando en tu terminal local (no en el chat): node .agents/bin/secret-guard.js set-pin`
    };
  }

  const activeSession = getActiveSession(projectRoot);
  if (activeSession) {
    return { decision: 'allow' };
  }

  return {
    decision: 'deny',
    reason: `[Exo Secret Guard] Acceso bloqueado a "${targetSummary}" porque la bóveda está cerrada. Para autorizar durante ${DEFAULT_TTL_MINUTES} min sin exponer tu clave en el chat, ejecuta en tu terminal: node .agents/bin/secret-guard.js unlock`
  };
}

function readStdinJson() {
  try {
    if (process.stdin.isTTY) return {};
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return { __parseError: true };
  }
}

function promptHiddenPin(promptLabel) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(new Error('Terminal interactiva (TTY) requerida para ingresar la clave maestra de forma segura.'));
      return;
    }

    process.stdout.write(promptLabel);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    let buffer = '';

    stdin.resume();
    stdin.setEncoding('utf8');
    if (typeof stdin.setRawMode === 'function') {
      stdin.setRawMode(true);
    }

    function cleanup() {
      stdin.removeListener('data', onData);
      if (typeof stdin.setRawMode === 'function') {
        stdin.setRawMode(Boolean(wasRaw));
      }
      stdin.pause();
    }

    function onData(chunk) {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          process.stdout.write('\n');
          cleanup();
          resolve(buffer);
          return;
        }
        if (ch === '\u0003') {
          process.stdout.write('\n');
          cleanup();
          reject(new Error('Operación cancelada por el usuario.'));
          return;
        }
        if (ch === '\b' || ch === '\x7f') {
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        buffer += ch;
        process.stdout.write('*');
      }
    }

    stdin.on('data', onData);
  });
}

async function handleCli() {
  const args = process.argv.slice(2);
  const cmd = args[0] || '--help';
  const projectRoot = resolveProjectRoot({});

  if (cmd === '--hook') {
    const payload = readStdinJson();
    if (payload.__parseError) {
      process.stdout.write(JSON.stringify({
        decision: 'deny',
        reason: '[Exo Secret Guard] Error leyendo payload de seguridad PreToolUse.'
      }));
      return;
    }
    const result = evaluatePreToolUse(payload);
    process.stdout.write(JSON.stringify(result));
    return;
  }

  if (cmd === 'set-pin') {
    if (!process.stdin.isTTY) {
      console.error('❌ [Exo Secret Guard] `set-pin` requiere una terminal interactiva humana (no ejecutable vía LLM/pipe).');
      process.exit(1);
    }
    const isLocal = args.includes('--local');
    const targetVaultPath = isLocal ? getLocalVaultPath(projectRoot) : getGlobalVaultPath();

    const pin1 = await promptHiddenPin('🔐 Nueva clave maestra (mín. 6 caracteres): ');
    if (pin1.length < 6) {
      console.error('❌ La clave debe tener al menos 6 caracteres.');
      process.exit(1);
    }
    const pin2 = await promptHiddenPin('🔐 Confirma la clave maestra: ');
    if (pin1 !== pin2) {
      console.error('❌ Las claves no coinciden. Abortando.');
      process.exit(1);
    }

    const hashed = hashPin(pin1);
    const payload = {
      ...hashed,
      scope: isLocal ? 'project' : 'global',
      updatedAt: new Date().toISOString()
    };

    fs.mkdirSync(path.dirname(targetVaultPath), { recursive: true });
    fs.writeFileSync(targetVaultPath, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
    revokeSession(projectRoot);
    console.log(`✅ Clave maestra guardada como hash scrypt seguro en: ${targetVaultPath}`);
    return;
  }

  if (cmd === 'unlock') {
    if (!process.stdin.isTTY) {
      console.error('❌ [Exo Secret Guard] `unlock` requiere una terminal interactiva humana.');
      process.exit(1);
    }

    const { exists, vaultPath, vault } = readVault(projectRoot);
    if (!exists || !vault) {
      console.error(`⚠️ No existe clave configurada aún. Ejecuta primero: node .agents/bin/secret-guard.js set-pin`);
      process.exit(1);
    }

    const ttlIdx = args.indexOf('--ttl');
    const ttl = ttlIdx !== -1 ? Number(args[ttlIdx + 1]) : DEFAULT_TTL_MINUTES;

    const pin = await promptHiddenPin('🔓 Ingresa tu clave maestra para desbloquear secretos: ');
    if (!verifyPinAgainstVault(pin, vault)) {
      console.error('❌ Clave incorrecta. Acceso denegado.');
      process.exit(1);
    }

    const session = createUnlockSession(projectRoot, vault, ttl);
    const mins = Math.round((session.expiresAt - session.unlockedAt) / 60000);
    console.log(`✅ Bóveda desbloqueada para "${path.basename(projectRoot)}" durante ${mins} minuto(s) (hash origen: ${vaultPath}).`);
    return;
  }

  if (cmd === 'lock') {
    const revoked = revokeSession(projectRoot);
    console.log(revoked
      ? '🔒 Bóveda bloqueada nuevamente. Sesión temporal eliminada.'
      : '🔒 La bóveda ya estaba bloqueada.');
    return;
  }

  if (cmd === 'status') {
    const { exists, vaultPath } = readVault(projectRoot);
    const session = getActiveSession(projectRoot);
    const remainingSec = session ? Math.max(0, Math.round((session.expiresAt - Date.now()) / 1000)) : 0;
    console.log(JSON.stringify({
      project: path.basename(projectRoot),
      vaultConfigured: exists,
      vaultScope: exists ? (vaultPath === getLocalVaultPath(projectRoot) ? 'project' : 'global') : null,
      state: session ? 'UNLOCKED' : 'LOCKED',
      remainingSeconds: remainingSec
    }, null, 2));
    return;
  }

  console.log([
    'Exo Advance Secret Vault Guard (scrypt + PreToolUse Gate)',
    'Comandos:',
    '  node .agents/bin/secret-guard.js set-pin [--local]   Configura clave maestra en hash scrypt (TTY)',
    '  node .agents/bin/secret-guard.js unlock [--ttl 10]   Desbloquea lectura temporal de secretos (TTY)',
    '  node .agents/bin/secret-guard.js lock                Cierra inmediatamente la sesión activa',
    '  node .agents/bin/secret-guard.js status              Consulta el estado actual de la bóveda'
  ].join('\n'));
}

if (require.main === module) {
  handleCli().catch(err => {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  });
}

module.exports = {
  unwrapArgString,
  resolveProjectRoot,
  getGlobalVaultPath,
  getLocalVaultPath,
  getVaultPath,
  getSessionPath,
  hashPin,
  verifyPinAgainstVault,
  createUnlockSession,
  getActiveSession,
  revokeSession,
  isSensitivePath,
  isSensitiveCommand,
  evaluatePreToolUse
};
