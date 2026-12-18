# Regla Inquebrantable: Bóveda de Secretos & Acceso Determinista (Secret Vault Gate)
> Estándar de Ciberseguridad Zero-Trust — Exo Advance

**Estado:** INQUEBRANTABLE (Core Invariant)

1. **Bloqueo Determinista vía `PreToolUse` (`secret-guard.js`):**
   - Toda lectura o inspección de archivos sensibles (`.env`, `.env.local`, `.env.mcp`, `*.pem`, `*.key`, `*.pfx`, `service-account*.json`, `*credentials*`) y comandos que expongan variables de entorno queda interceptada por `.agents/hooks.json` (`exo-secret-guard`).
   - Queda estrictamente **prohibido** pedir o recibir contraseñas/PINs maestros en el chat (para no contaminar historiales ni logs de conversación).
   - Cuando el usuario necesite consultar o editar un secreto protegido, el agente debe indicarle ejecutar en su **terminal local**:
     `node .agents/bin/secret-guard.js unlock`
   - Primera configuración en máquina o proyecto: `node .agents/bin/secret-guard.js set-pin` (almacena únicamente hash `scrypt` con salt fuera de Git en `~/.exo-security/vault.json` o `.agents/.secret-vault.json` ignorado).

2. **Confidencialidad y Enmascaramiento en Chat:**
   - Incluso con la bóveda desbloqueada temporalmente, el agente **nunca** debe imprimir secretos completos (API keys, tokens `sk_live_`, service roles, JWT secrets) en respuestas del chat salvo orden expresa y puntual del usuario; por defecto siempre debe enmascarar (`abcd****wxyz`) o confirmar únicamente existencia/formato.

3. **Prohibición de Evasión:**
   - Prohibido intentar leer `~/.exo-security/`, `.agents/.secret-vault.json` o manipular archivos temporales de sesión desde herramientas del agente.
