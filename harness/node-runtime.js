// node-runtime.js — WebContainer-backed Node.js runtime for Ha.
// Gives the agent a real Node.js environment in the browser: run shell/npm
// commands, manage a virtual filesystem, execute CLI tools. No backend.
//
// WebContainer requires cross-origin isolation (COOP/COEP). Ha's root
// serviceWorker.js injects those headers, so this normally just works.
// The API is loaded lazily from CDN on first use and IS NOT bundled.

const CDN = 'https://cdn.jsdelivr.net/npm/@webcontainer/api@1.6.1/+esm';
const BOOT_TIMEOUT = 90000;   // first boot downloads a WASM runtime
const CMD_TIMEOUT = 120000;

let apiPromise = null;
let containerPromise = null;
let lastError = null;

function loadApi() {
  if (!apiPromise) {
    apiPromise = import(/* @vite-ignore */ CDN).catch((e) => {
      apiPromise = null;
      lastError = e;
      throw e;
    });
  }
  return apiPromise;
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error(label + ' 超时（' + ms + 'ms）')), ms))
  ]);
}

export function nodeStatus() {
  return {
    ready: !!containerPromise,
    booted: !!containerPromise && !lastError,
    isolated: typeof window !== 'undefined' ? !!window.crossOriginIsolated : false,
    error: lastError ? String(lastError.message || lastError).slice(0, 300) : null
  };
}

async function ensureContainer() {
  if (containerPromise) return containerPromise;
  containerPromise = (async () => {
    if (typeof window !== 'undefined' && !window.crossOriginIsolated) {
      throw new Error('未启用跨域隔离（COOP/COEP），WebContainer 无法启动。请通过 https 或 localhost 访问。');
    }
    const api = await loadApi();
    if (!api.WebContainer) throw new Error('WebContainer API 加载失败');
    const wc = await withTimeout(api.WebContainer.boot(), BOOT_TIMEOUT, 'WebContainer 启动');
    return wc;
  })().catch((e) => {
    containerPromise = null;
    lastError = e;
    throw e;
  });
  return containerPromise;
}

function collectOutput(process) {
  let out = '';
  try {
    process.output.pipeTo(new WritableStream({ write(chunk) { out += chunk; } })).catch(() => {});
  } catch (e) {}
  return () => out;
}

// Run a shell command inside the container.
export async function nodeExec(cmd, { timeoutMs = CMD_TIMEOUT, signal } = {}) {
  try {
    const wc = await ensureContainer();
    const parts = tokenize(String(cmd || ''));
    if (!parts.length) return { error: '命令为空' };
    const proc = await wc.spawn(parts[0], parts.slice(1));
    const getOut = collectOutput(proc);
    if (signal && signal.addEventListener) {
      signal.addEventListener('abort', () => { try { proc.kill(); } catch (e) {} }, { once: true });
    }
    const timeout = Math.max(1000, Math.min(CMD_TIMEOUT, Number(timeoutMs) || CMD_TIMEOUT));
    const code = await withTimeout(proc.exit, timeout, '命令执行');
    return { cmd, exit: code, output: getOut().slice(-8000) };
  } catch (e) {
    return { error: 'Node 运行器失败：' + String(e && e.message || e).slice(0, 400) };
  }
}

// Write a workspace file into the container filesystem.
export async function nodeWrite(path, text) {
  try {
    const wc = await ensureContainer();
    const p = String(path || '').trim();
    if (!p) return { error: '路径为空' };
    await wc.fs.writeFile(p, String(text == null ? '' : text), 'utf-8');
    return { path: p, bytes: String(text || '').length };
  } catch (e) {
    return { error: '写入失败：' + String(e && e.message || e).slice(0, 300) };
  }
}

// Read a file from the container filesystem.
export async function nodeRead(path) {
  try {
    const wc = await ensureContainer();
    const p = String(path || '').trim();
    if (!p) return { error: '路径为空' };
    const text = await wc.fs.readFile(p, 'utf-8');
    return { path: p, text: String(text).slice(0, 20000) };
  } catch (e) {
    return { error: '读取失败：' + String(e && e.message || e).slice(0, 300) };
  }
}

// Minimal shell tokenizer: supports quotes and escapes, no pipes/redirects.
function tokenize(s) {
  const out = [];
  let cur = '', quote = null, esc = false;
  for (const ch of s) {
    if (esc) { cur += ch; esc = false; continue; }
    if (ch === '\\') { esc = true; continue; }
    if (quote) {
      if (ch === quote) { quote = null; } else cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (/\s/.test(ch)) { if (cur) { out.push(cur); cur = ''; } continue; }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

export const nodeTools = {
  'node.exec': {
    requiresSandbox: false,
    description: 'Run a shell/Node/npm command inside an in-browser Node.js runtime (WebContainer). Supports npm install, node scripts and CLI tools. Boot is lazy and may take a while on first use.',
    parameters: {
      type: 'object',
      properties: {
        cmd: { type: 'string', description: 'command to run, e.g. "node -e console.log(1+1)" or "npm install lodash"' },
        timeoutMs: { type: 'number', description: 'optional timeout in ms (default 120000)' }
      },
      required: ['cmd']
    },
    run: (a, signal) => nodeExec(a.cmd, { timeoutMs: a.timeoutMs, signal })
  },
  'node.write': {
    requiresSandbox: false,
    description: 'Write a file into the Node runtime virtual filesystem (e.g. /project/index.js).',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'absolute path in the container, e.g. /project/app.js' },
        text: { type: 'string', description: 'file contents' }
      },
      required: ['path', 'text']
    },
    run: (a) => nodeWrite(a.path, a.text)
  },
  'node.read': {
    requiresSandbox: false,
    description: 'Read a file from the Node runtime virtual filesystem.',
    parameters: {
      type: 'object',
      properties: { path: { type: 'string', description: 'absolute path in the container' } },
      required: ['path']
    },
    run: (a) => nodeRead(a.path)
  }
};
