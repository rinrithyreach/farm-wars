import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import {
  checkPassword,
  cleanName,
  DECOY,
  goodPassword,
  hashPassword,
  hashToken,
  limiter,
  newToken,
} from './auth.js';
import { openDb } from './db.js';
import { createRooms } from './rooms.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
};
const DAY = 86_400_000,
  SESSION_DAYS = 30,
  MAX_BODY = 64 * 1024,
  COOKIE = 'psok_session';

class HttpError extends Error {
  constructor(status, code, extra) {
    super(code);
    Object.assign(this, { status, code, extra });
  }
}

/** `proxies` is how many trusted reverse proxies sit in front of the server (0 = none). */
export function createApp({ dataDir, proxies = 0, grace } = {}) {
  const db = openDb(dataDir);
  const rooms = createRooms({ grace });
  const limits = {
    account: limiter(10, 10 * 60_000),
    address: limiter(60, 10 * 60_000),
    register: limiter(20, 60 * 60_000),
  };

  const clientIp = (req) => {
    if (proxies > 0) {
      const chain = String(req.headers['x-forwarded-for'] || '').split(',');
      const ip = chain[chain.length - proxies]?.trim();
      if (ip) return ip;
    }
    return req.socket.remoteAddress;
  };
  const token = (req) => {
    const m = /(?:^|;\s*)psok_session=([\w-]{43})(?:;|$)/.exec(req.headers.cookie || '');
    return m && m[1];
  };
  const currentUser = (req) => {
    const t = token(req);
    return t ? db.userBySession(hashToken(t)) : undefined;
  };
  const sameSite = (req) => {
    const o = req.headers.origin;
    if (!o) return false;
    try {
      return new URL(o).host === req.headers.host;
    } catch {
      return false;
    }
  };
  const setCookie = (req, res, value, days) => {
    const https = req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https';
    res.setHeader(
      'Set-Cookie',
      `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${days * 86_400}${https ? '; Secure' : ''}`,
    );
  };
  const signIn = (req, res, user) => {
    const t = newToken();
    db.addSession(hashToken(t), user.id, Date.now() + SESSION_DAYS * DAY);
    setCookie(req, res, t, SESSION_DAYS);
    return profile(user);
  };
  const profile = (u) => ({ user: { id: u.id, name: u.name, best: u.best }, save: db.getSave(u.id) });

  async function readJson(req) {
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new HttpError(415, 'bad_request');
    const parts = [];
    let size = 0;
    for await (const c of req) {
      if ((size += c.length) > MAX_BODY) throw new HttpError(413, 'too_big');
      parts.push(c);
    }
    let body;
    try {
      body = JSON.parse(Buffer.concat(parts).toString());
    } catch {
      throw new HttpError(400, 'bad_request');
    }
    if (!body || typeof body !== 'object') throw new HttpError(400, 'bad_request');
    return body;
  }

  const routes = {
    'GET /api/me': (req) => {
      const u = currentUser(req);
      return u ? profile(u) : { user: null, save: null };
    },

    'POST /api/register': async (req, res) => {
      const { name, password } = await readJson(req);
      const n = cleanName(name),
        ip = clientIp(req);
      if (!n) throw new HttpError(400, 'bad_name');
      if (!goodPassword(password)) throw new HttpError(400, 'bad_password');
      if (limits.register.blocked(ip)) throw new HttpError(429, 'rate');
      if (db.userByKey(n.key)) throw new HttpError(409, 'name_taken');
      limits.register.hit(ip);
      const user = db.addUser(n.name, n.key, await hashPassword(password));
      if (!user) throw new HttpError(409, 'name_taken');
      return signIn(req, res, user);
    },

    'POST /api/login': async (req, res) => {
      const { name, password } = await readJson(req);
      const n = cleanName(name),
        ip = clientIp(req);
      if (!n || !goodPassword(password)) throw new HttpError(401, 'bad_login');
      const who = ip + ' ' + n.key;
      if (limits.account.blocked(who) || limits.address.blocked(ip)) throw new HttpError(429, 'rate');
      // Counted before the slow check, so parallel guesses cannot slip past the limit.
      limits.account.hit(who);
      limits.address.hit(ip);
      const user = db.userByKey(n.key);
      const ok = await checkPassword(password, user ? user.pass : DECOY);
      if (!user || !ok) throw new HttpError(401, 'bad_login');
      limits.account.clear(who);
      return signIn(req, res, user);
    },

    'POST /api/logout': (req, res) => {
      const t = token(req);
      if (t) db.dropSession(hashToken(t));
      setCookie(req, res, '', 0);
      return { ok: true };
    },

    'PUT /api/save': async (req) => {
      const u = currentUser(req);
      if (!u) throw new HttpError(401, 'signed_out');
      const { data, rev, sid, seq, best } = await readJson(req);
      const fine =
        (data === null || (typeof data === 'object' && data.v === 1)) &&
        Number.isSafeInteger(rev) &&
        Number.isSafeInteger(seq) &&
        typeof sid === 'string' &&
        /^[\w-]{8,40}$/.test(sid) &&
        (best === undefined || (Number.isInteger(best) && best >= 0 && best < 10_000));
      if (!fine) throw new HttpError(400, 'bad_request');
      const r = db.putSave(u.id, { data, rev, sid, seq, best: best || 0 });
      if (!r.ok) throw new HttpError(409, 'conflict', { save: r.save });
      return { rev: r.rev };
    },
  };

  async function sendFile(req, res, path) {
    // Only the game itself is public: never the server code or the database.
    const rel = normalize(path === '/' ? 'index.html' : path.slice(1));
    const type = TYPES[extname(rel).toLowerCase()];
    const allowed = rel === 'index.html' || /^(css|js|img|audio)$/.test(rel.split(sep)[0]);
    if (!allowed || !type) throw new HttpError(404, 'not_found');
    const file = join(ROOT, rel);
    let info, body;
    try {
      info = await stat(file);
      const etag = `"${info.size.toString(36)}-${Math.trunc(info.mtimeMs).toString(36)}"`;
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'no-cache');
      if (req.headers['if-none-match'] === etag) {
        res.writeHead(304).end();
        return;
      }
      body = await readFile(file);
    } catch {
      throw new HttpError(404, 'not_found');
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  async function handle(req, res) {
    const host = req.headers.host || '';
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; " +
        `connect-src 'self'${/^[\w.:[\]-]+$/.test(host) ? ` ws://${host} wss://${host}` : ''}; ` +
        "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
    );
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      throw new HttpError(400, 'bad_request');
    }
    if (path.startsWith('/api/')) {
      const route = routes[`${req.method} ${path}`];
      if (!route) throw new HttpError(404, 'not_found');
      if (req.method !== 'GET' && !sameSite(req)) throw new HttpError(403, 'bad_origin');
      const out = await route(req, res);
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(out));
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'bad_request');
    await sendFile(req, res, path);
  }

  const server = createServer((req, res) => {
    handle(req, res).catch((e) => {
      const known = e instanceof HttpError;
      if (!known) console.error(e);
      if (res.headersSent) return res.destroy();
      // The rest of an oversized upload is not worth reading.
      if (known && e.status === 413) res.setHeader('Connection', 'close');
      res.writeHead(known ? e.status : 500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: known ? e.code : 'server', ...(known && e.extra) }));
    });
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 128 * 1024 });
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => socket.destroy());
    const refuse = (line) => socket.end(`HTTP/1.1 ${line}\r\nConnection: close\r\n\r\n`);
    if (req.url.split('?')[0] !== '/ws') return refuse('404 Not Found');
    if (!sameSite(req)) return refuse('403 Forbidden');
    const user = currentUser(req);
    if (!user) return refuse('401 Unauthorized');
    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.alive = true;
      ws.on('pong', () => (ws.alive = true));
      rooms.connect(ws, user);
    });
  });
  const beat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) ws.terminate();
      else {
        ws.alive = false;
        ws.ping();
      }
    }
  }, 15_000);
  const sweep = setInterval(() => db.dropExpired(), 6 * 3_600_000);
  beat.unref();
  sweep.unref();
  db.dropExpired();

  return {
    server,
    async stop() {
      clearInterval(beat);
      clearInterval(sweep);
      for (const ws of wss.clients) ws.close(1001);
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
      db.close();
    },
  };
}
