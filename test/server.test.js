import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { WebSocket } from 'ws';
import { createApp } from '../server/app.js';

let app, base, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'psok-'));
  app = createApp({ dataDir: dir, grace: 300 });
  await new Promise((ok) => app.server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${app.server.address().port}`;
});
after(async () => {
  await app.stop();
  rmSync(dir, { recursive: true, force: true });
});

const call = async (method, path, body, { cookie, origin = base } = {}) => {
  const r = await fetch(base + path, {
    method,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(cookie && { cookie }), ...(origin && { origin }) },
    body: body && JSON.stringify(body),
  });
  return {
    status: r.status,
    body: await r.json().catch(() => null),
    cookie: (r.headers.get('set-cookie') || '').split(';')[0],
    setCookie: r.headers.get('set-cookie') || '',
  };
};
const player = async (name) => {
  const r = await call('POST', '/api/register', { name, password: 'farm-password' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r;
};
const farm = (day) => ({ v: 1, day });

test('register, log out, log in', async () => {
  const r = await player('ពូសុខ');
  assert.equal(r.body.user.name, 'ពូសុខ');
  assert.match(r.setCookie, /HttpOnly/);
  assert.match(r.setCookie, /SameSite=Lax/);
  assert.equal((await call('GET', '/api/me', null, r)).body.user.name, 'ពូសុខ');

  await call('POST', '/api/logout', {}, r);
  assert.equal((await call('GET', '/api/me', null, r)).body.user, null);

  const again = await call('POST', '/api/login', { name: ' ពូសុខ ', password: 'farm-password' });
  assert.equal(again.status, 200);
  assert.equal((await call('POST', '/api/login', { name: 'ពូសុខ', password: 'wrong-password' })).status, 401);
  assert.equal((await call('POST', '/api/login', { name: 'nobody', password: 'wrong-password' })).body.error, 'bad_login');
});

test('names are unique whatever the letter case or hidden characters', async () => {
  await player('Dara');
  for (const name of ['dara', 'DARA', 'Da\u200bra'])
    assert.equal((await call('POST', '/api/register', { name, password: 'farm-password' })).body.error, 'name_taken');
});

test('bad names and passwords are refused', async () => {
  for (const name of ['', 'x', 'a'.repeat(21), '<b>bold</b>', '  ', 7, null])
    assert.equal((await call('POST', '/api/register', { name, password: 'farm-password' })).body.error, 'bad_name');
  for (const password of ['short', '', null, 'x'.repeat(129)])
    assert.equal((await call('POST', '/api/register', { name: 'Someone', password })).body.error, 'bad_password');
});

test('passwords and session tokens are not stored in readable form', async () => {
  const r = await player('Secretive');
  const raw = ['game.db', 'game.db-wal'].map((f) => readFileSync(join(dir, f)).toString('latin1')).join('');
  assert.ok(raw.includes('Secretive'));
  assert.ok(!raw.includes('farm-password'));
  assert.ok(!raw.includes(r.cookie.split('=')[1]));
});

test('repeated wrong passwords are slowed down', async () => {
  await player('Target');
  let last;
  for (let i = 0; i < 11; i++) last = await call('POST', '/api/login', { name: 'Target', password: 'wrong-password' });
  assert.equal(last.status, 429);
});

test('a save needs a signed-in player and a request from the game itself', async () => {
  const r = await player('Saver');
  const save = { data: farm(1), rev: 0, sid: 'page-one', seq: 1 };
  assert.equal((await call('PUT', '/api/save', save)).status, 401);
  assert.equal((await call('PUT', '/api/save', save, { ...r, origin: 'http://evil.example' })).status, 403);
  assert.equal((await call('PUT', '/api/save', save, { ...r, origin: null })).status, 403);
  assert.equal((await call('PUT', '/api/save', { ...save, data: { v: 2 } }, r)).status, 400);
  assert.equal((await call('PUT', '/api/save', { ...save, data: { v: 1, x: 'x'.repeat(70000) } }, r)).status, 413);
  assert.equal((await call('PUT', '/api/save', save, r)).status, 200);
  assert.equal((await call('GET', '/api/me', null, r)).body.save.data.day, 1);
});

test('an old page can never overwrite newer progress', async () => {
  const r = await player('TwoTabs');
  const put = (sid, seq, rev, day, best) => call('PUT', '/api/save', { data: day && farm(day), rev, sid, seq, best }, r);
  assert.equal((await put('tab-aaaa', 1, 0, 1)).body.rev, 1);
  assert.equal((await put('tab-aaaa', 2, 0, 2)).body.rev, 2, 'same page: a lost answer does not matter');
  assert.equal((await put('tab-aaaa', 1, 0, 1)).body.rev, 2, 'a late duplicate is ignored');
  assert.equal((await put('tab-bbbb', 1, 2, 5)).body.rev, 3, 'second page continues from the newest farm');

  const stale = await put('tab-aaaa', 3, 2, 3);
  assert.equal(stale.status, 409);
  assert.equal(stale.body.save.data.day, 5);
  assert.equal((await call('GET', '/api/me', null, r)).body.save.data.day, 5);

  assert.equal((await put('tab-bbbb', 2, 3, null, 9)).status, 200, 'game over clears the farm');
  const me = (await call('GET', '/api/me', null, r)).body;
  assert.equal(me.save.data, null);
  assert.equal(me.user.best, 9);
  await put('tab-bbbb', 3, 4, 1, 4);
  assert.equal((await call('GET', '/api/me', null, r)).body.user.best, 9, 'the record never goes down');
});

test('only the game files are served', async () => {
  const get = (path) =>
    new Promise((ok, no) => {
      request(base + '/', { path }, (r) => {
        r.resume();
        ok(r.statusCode);
      })
        .on('error', no)
        .end();
    });
  for (const p of ['/', '/js/game.js', '/js/net.js', '/css/style.css']) assert.equal(await get(p), 200, p);
  for (const p of [
    '/server/app.js',
    '/data/game.db',
    '/package.json',
    '/js/../server/app.js',
    '/js/%2e%2e/server/app.js',
    '/js/..%5c..%5cserver%5capp.js',
    '/js/%2e%2e%2fpackage.json',
    '/.gitignore',
    '/js',
  ])
    assert.equal(await get(p), 404, p);
});

/* ---------- rooms ---------- */
const socket = (cookie, origin = base) => {
  const ws = new WebSocket(base.replace('http', 'ws') + '/ws', { headers: { cookie }, origin });
  const got = [],
    waiting = [];
  ws.on('message', (d) => {
    got.push(JSON.parse(d));
    waiting.splice(0).forEach((f) => f());
  });
  return {
    ws,
    send: (o) => ws.send(JSON.stringify(o)),
    open: () => new Promise((ok, no) => ws.once('open', ok).once('error', no)),
    async next(t) {
      for (;;) {
        const i = got.findIndex((m) => m.t === t);
        if (i >= 0) return got.splice(i, 1)[0];
        await new Promise((ok, no) => {
          waiting.push(ok);
          setTimeout(() => no(new Error('no message: ' + t)), 2000).unref();
        });
      }
    },
  };
};
const enter = async (who, hello) => {
  const s = socket(who.cookie);
  await s.open();
  s.send(hello);
  return s;
};

test('rooms: join, exchange messages, reconnect, close', async () => {
  const [a, b, c] = [await player('Host'), await player('Guest'), await player('Third')];
  await assert.rejects(socket('').open(), /401/);
  await assert.rejects(socket(a.cookie, 'http://evil.example').open(), /403/);

  const host = await enter(a, { t: 'host' });
  const { code, me } = await host.next('room');
  assert.match(code, /^\d{6}$/);
  assert.equal(me, 1);

  assert.equal((await (await enter(b, { t: 'join', code: '000000' })).next('err')).e, 'no_room');
  assert.equal((await (await enter(a, { t: 'join', code })).next('err')).e, 'own_room');

  let guest = await enter(b, { t: 'join', code });
  const seat = await guest.next('room');
  assert.equal(seat.me, 2);
  assert.deepEqual(seat.players.map((p) => p.name), ['Host', 'Guest']);

  guest.send({ t: 'x', d: { hi: 1 } });
  assert.deepEqual(await host.next('x'), { t: 'x', f: 2, d: { hi: 1 } });
  host.send({ t: 'x', d: { farm: 1 } });
  assert.deepEqual((await guest.next('x')).d, { farm: 1 });

  // A dropped connection keeps its place for a moment.
  guest.ws.terminate();
  guest = await enter(b, { t: 'join', code });
  assert.equal((await guest.next('room')).me, 2);
  host.ws.terminate();
  const host2 = await enter(a, { t: 'host', code });
  assert.equal((await host2.next('room')).host, true);

  const third = await enter(c, { t: 'join', code });
  assert.equal((await third.next('room')).me, 3);
  third.send({ t: 'leave' });

  // The host is gone for good: the room closes.
  host2.ws.terminate();
  assert.equal((await guest.next('closed')).why, 'host_left');
  assert.equal((await (await enter(b, { t: 'join', code })).next('err')).e, 'no_room');
});

test('rooms hold four players', async () => {
  const people = [];
  for (const n of ['P1', 'P2', 'P3', 'P4', 'P5']) people.push(await player(n));
  const host = await enter(people[0], { t: 'host' });
  const { code } = await host.next('room');
  for (const p of people.slice(1, 4)) await (await enter(p, { t: 'join', code })).next('room');
  assert.equal((await (await enter(people[4], { t: 'join', code })).next('err')).e, 'full');
});
