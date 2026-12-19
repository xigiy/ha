// github-tools.js — GitHub REST API tools for Ha.
// Lets the agent pull repo files into the workspace, commit workspace changes
// back to a repo, and trigger a workflow (deploy). No CORS proxy needed:
// GitHub REST API sends CORS headers. Token is supplied by the user in settings
// and never hard-coded here.
//
// Design:
//   - pull:   GET /repos/{owner}/{repo}/contents/{path}  (recursive for dirs)
//   - commit: Git Data API (blob -> tree -> commit -> ref update) for multi-file
//   - deploy: POST /repos/{owner}/{repo}/actions/workflows/{file}/dispatches

const API = 'https://api.github.com';
const DEFAULT_TIMEOUT = 30000;

// Config is injected by agent.html so the token can live in settings.
let config = { token: '', owner: 'xigiy', repo: 'ha', branch: 'main' };
let ws = null; // workspace injected by agent.html
export function configureGithub(cfg) { config = { ...config, ...(cfg || {}) }; }
export function injectWorkspace(w) { ws = w; }
export function githubStatus() {
  return {
    configured: !!(config.token && config.owner && config.repo),
    owner: config.owner, repo: config.repo, branch: config.branch,
    hasToken: !!config.token
  };
}

function authHeaders(extra = {}) {
  const h = { 'Accept': 'application/vnd.github+json', ...extra };
  if (config.token) h['Authorization'] = 'Bearer ' + config.token;
  return h;
}

async function req(path, { method = 'GET', body, timeout = DEFAULT_TIMEOUT } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const r = await fetch(API + path, {
      method,
      headers: authHeaders(body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal
    });
    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = text; }
    if (!r.ok) {
      const msg = (data && (data.message || data.error)) || text.slice(0, 200);
      throw new Error('GitHub ' + r.status + ': ' + msg);
    }
    return data;
  } finally { clearTimeout(timer); }
}

function parseRepo(repoInput) {
  const s = String(repoInput || '').trim();
  if (!s) return { owner: config.owner, repo: config.repo };
  if (s.includes('/')) { const [o, r] = s.split('/'); return { owner: o, repo: r }; }
  return { owner: config.owner, repo: s };
}

// ---------- pull ----------
async function listTree(owner, repo, branch, subPath) {
  const clean = String(subPath || '').replace(/^\/+|\/+$/g, '');
  const q = encodeURIComponent(clean);
  const data = await req(`/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);
  const items = (data.tree || []).filter(x => x.type === 'blob' && (!clean || x.path.startsWith(clean + '/')));
  return { truncated: !!data.truncated, items };
}

async function pullFiles(path, { owner, repo, branch, maxFiles = 200, scope } = {}) {
  const r = parseRepo(repo);
  const br = branch || config.branch;
  const tree = await listTree(r.owner, r.repo, br, path);
  if (!tree.items.length) return { error: '没有找到文件', path: path || '/' };
  const files = tree.items.slice(0, maxFiles);
  const out = [];
  for (const item of files) {
    try {
      const raw = await req(`/repos/${r.owner}/${r.repo}/contents/${item.path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(br)}`);
      const content = raw && raw.content ? decodeBase64Utf8(raw.content) : '';
      if (scope && ws) await ws.write(item.path, content, scope);
      out.push({ path: item.path, bytes: content.length });
    } catch (e) {
      out.push({ path: item.path, error: String(e.message || e).slice(0, 150) });
    }
  }
  return { repo: r.owner + '/' + r.repo, branch: br, count: out.length, truncated: tree.truncated, files: out };
}

// ---------- commit (multi-file, Git Data API) ----------
async function commitFiles(files, message, { owner, repo, branch, scope } = {}) {
  const r = parseRepo(repo);
  const br = branch || config.branch;
  const list = Array.isArray(files) ? files : [];
  if (!list.length) return { error: '没有要提交的文件' };
  if (!message) return { error: '缺少提交信息' };

  // Get current branch head + base tree
  const ref = await req(`/repos/${r.owner}/${r.repo}/git/ref/heads/${encodeURIComponent(br)}`);
  const headSha = ref.object.sha;
  const commit = await req(`/repos/${r.owner}/${r.repo}/git/commits/${headSha}`);
  const baseTree = commit.tree.sha;

  // Build blobs and tree entries
  const treeEntries = [];
  for (const f of list) {
    const p = String(f.path || '').replace(/^\/+/, '');
    if (!p) continue;
    let content = f.content;
    if (content == null && scope && ws) {
      try { const rec = await ws.read(p, scope); content = rec && rec.text; } catch (e) { content = null; }
    }
    if (content == null) { treeEntries.push({ path: p, error: '内容为空' }); continue; }
    const blob = await req(`/repos/${r.owner}/${r.repo}/git/blobs`, {
      method: 'POST',
      body: { content: encodeBase64Utf8(String(content)), encoding: 'base64' }
    });
    treeEntries.push({ path: p, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const valid = treeEntries.filter(x => x.sha);
  if (!valid.length) return { error: '没有有效文件可提交', details: treeEntries };

  const newTree = await req(`/repos/${r.owner}/${r.repo}/git/trees`, {
    method: 'POST', body: { base_tree: baseTree, tree: valid }
  });
  const newCommit = await req(`/repos/${r.owner}/${r.repo}/git/commits`, {
    method: 'POST',
    body: {
      message: String(message),
      tree: newTree.sha,
      parents: [headSha],
      author: { name: config.authorName || 'Ha Agent', email: config.authorEmail || 'ha@local' }
    }
  });
  await req(`/repos/${r.owner}/${r.repo}/git/refs/heads/${encodeURIComponent(br)}`, {
    method: 'PATCH', body: { sha: newCommit.sha, force: false }
  });
  return { repo: r.owner + '/' + r.repo, branch: br, sha: newCommit.sha, files: valid.length,
           url: `https://github.com/${r.owner}/${r.repo}/commit/${newCommit.sha}` };
}

// ---------- deploy ----------
async function deploy({ owner, repo, workflow = 'deploy.yml', branch, ref } = {}) {
  const r = parseRepo(repo);
  const br = ref || branch || config.branch;
  await req(`/repos/${r.owner}/${r.repo}/actions/workflows/${encodeURIComponent(workflow)}/dispatches`, {
    method: 'POST', body: { ref: br }
  });
  return { repo: r.owner + '/' + r.repo, workflow, ref: br, triggered: true,
           url: `https://github.com/${r.owner}/${r.repo}/actions` };
}

// ---------- status ----------
async function repoInfo({ owner, repo, branch } = {}) {
  const r = parseRepo(repo);
  const info = await req(`/repos/${r.owner}/${r.repo}`);
  const br = branch || info.default_branch || config.branch;
  const commits = await req(`/repos/${r.owner}/${r.repo}/commits?sha=${encodeURIComponent(br)}&per_page=1`);
  return {
    repo: info.full_name, defaultBranch: info.default_branch, branch: br,
    private: info.private, htmlUrl: info.html_url,
    latest: commits[0] ? { sha: commits[0].sha.slice(0, 7), message: commits[0].commit.message.split('\n')[0], date: commits[0].commit.committer.date } : null
  };
}

// ---------- base64 helpers (UTF-8 safe) ----------
function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(bin);
}
function decodeBase64Utf8(b64) {
  const bin = atob(String(b64).replace(/\s/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export const githubTools = {
  'github.pull': {
    requiresSandbox: false,
    description: 'Pull files from a GitHub repository into the browser workspace. Specify a subpath (or empty for whole repo).',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'subpath to pull, e.g. "docs" (empty = whole repo)' },
        repo: { type: 'string', description: 'owner/repo or repo name (optional, uses configured repo)' },
        branch: { type: 'string', description: 'branch (optional, uses configured branch)' },
        maxFiles: { type: 'number', description: 'max files to pull (default 200)' }
      }
    },
    run: (a) => pullFiles(a.path, { repo: a.repo, branch: a.branch, maxFiles: a.maxFiles, scope: a.__scope })
  },
  'github.commit': {
    requiresSandbox: false,
    description: 'Commit workspace files to a GitHub repo in one commit (Git Data API). Provide files [{path, content?}] — if content omitted, reads from workspace. Then pushes by updating the branch ref.',
    parameters: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'commit message' },
        files: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path'] }, description: 'files to commit' },
        repo: { type: 'string', description: 'owner/repo (optional)' },
        branch: { type: 'string', description: 'branch (optional)' }
      },
      required: ['message', 'files']
    },
    run: (a) => commitFiles(a.files, a.message, { repo: a.repo, branch: a.branch, scope: a.__scope })
  },
  'github.deploy': {
    requiresSandbox: false,
    description: 'Trigger a GitHub Actions workflow (workflow_dispatch) — use this to deploy after committing.',
    parameters: {
      type: 'object',
      properties: {
        workflow: { type: 'string', description: 'workflow file name, e.g. "deploy.yml"' },
        repo: { type: 'string', description: 'owner/repo (optional)' },
        branch: { type: 'string', description: 'ref/branch to run on (optional)' }
      }
    },
    run: (a) => deploy({ workflow: a.workflow, repo: a.repo, branch: a.branch })
  },
  'github.status': {
    requiresSandbox: false,
    description: 'Get GitHub repo info: default branch, latest commit, visibility.',
    parameters: {
      type: 'object',
      properties: {
        repo: { type: 'string', description: 'owner/repo (optional)' },
        branch: { type: 'string', description: 'branch (optional)' }
      }
    },
    run: (a) => repoInfo({ repo: a.repo, branch: a.branch })
  }
};
