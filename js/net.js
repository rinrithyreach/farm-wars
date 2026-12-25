/*
 * ការតភ្ជាប់ទៅម៉ាស៊ីនមេ៖ គណនី ការរក្សាទុក និងបន្ទប់លេងជាមួយគ្នា។
 * Accounts, cloud saves and co-op rooms. Knows nothing about the game rules (those are in game.js).
 * Without a server (index.html opened as a file, or static hosting) `online` stays false
 * and the game keeps saving in the browser as before.
 */
const Net = (() => {
  const N = {
    online: false,
    user: null, // { id, name, best }
    save: null, // the newest farm of this account
    state: 'ok', // 'ok' | 'wait' sending | 'err' retrying | 'auth' signed out | 'conflict' newer farm elsewhere
    room: null, // { code, me, host, players: [{ id, name, on }] }
    link: false, // is the room connection up right now
    on: {}, // callbacks set by game.js
  };
  const fire = (name, ...a) => N.on[name] && N.on[name](...a);

  /* ---------- API ---------- */
  async function api(method, path, body, opt) {
    let r;
    try {
      r = await fetch('api/' + path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
        ...opt,
      });
    } catch (e) {
      throw Object.assign(new Error('offline'), { code: 'offline', status: 0 });
    }
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) {
      const code = (j && j.error) || (r.ok ? 'offline' : 'server');
      throw Object.assign(new Error(code), { code, status: r.status, body: j });
    }
    return j;
  }

  /* ---------- គណនី ---------- */
  async function start() {
    if (!/^http/.test(location.protocol)) return;
    try {
      const r = await api('GET', 'me');
      if (!('user' in r)) return;
      N.online = true;
      if (r.user) enter(r);
    } catch (e) {}
  }
  const enter = (r) => {
    N.user = r.user;
    reconcile(r.save);
  };
  async function sign(path, name, password) {
    enter(await api('POST', path, { name, password }));
  }
  async function logout() {
    leave();
    // Give the last save a moment to arrive before the session ends.
    for (let i = 0; i < 30 && (busy || next) && N.state !== 'auth'; i++) await new Promise((f) => setTimeout(f, 100));
    await api('POST', 'logout', {});
    const c = cached();
    if (c && !c.dirty) drop();
    clearTimeout(timer);
    next = null;
    N.user = N.save = null;
    N.state = 'ok';
  }

  /* ---------- រក្សាទុកស្វ័យប្រវត្តិ ---------- */
  // One id for each page load; together with seq it lets the server order our writes.
  const sid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
  let rev = 0,
    seq = 0,
    next = null,
    busy = null,
    timer = 0,
    wait = 0;
  // Every save is also kept in this browser until the server confirms it, so nothing is lost offline.
  const key = () => 'psok:' + N.user.id;
  const cached = () => {
    try {
      return JSON.parse(localStorage.getItem(key()));
    } catch (e) {
      return null;
    }
  };
  const cache = (p, dirty) => {
    try {
      localStorage.setItem(key(), JSON.stringify({ data: p.data, best: p.best, rev, sid, seq: p.seq, dirty }));
    } catch (e) {}
  };
  const drop = () => {
    try {
      localStorage.removeItem(key());
    } catch (e) {}
  };
  const setState = (s) => {
    if (N.state === s) return;
    N.state = s;
    fire('state', s);
  };

  function reconcile(srv) {
    const c = cached();
    rev = srv ? srv.rev : 0;
    next = null;
    N.state = 'ok';
    N.save = srv ? srv.data : null;
    // Unsent progress continues the server's farm: same base, or written later by the same page.
    if (c && c.dirty && (c.rev === rev || (srv && c.sid === srv.sid && c.seq > srv.seq))) push(c.data, c.best);
    else drop();
  }
  function push(data, best = 0) {
    if (!N.user || N.state === 'conflict') return;
    N.save = data;
    if (best > N.user.best) N.user.best = best;
    next = { data, best: N.user.best, seq: ++seq };
    cache(next, 1);
    if (N.state !== 'auth') pump();
  }
  async function pump() {
    if (busy || !next) return;
    clearTimeout(timer);
    busy = next;
    next = null;
    const who = N.user;
    if (N.state === 'ok') setState('wait');
    try {
      const r = await api('PUT', 'save', { ...busy, rev, sid });
      const done = busy;
      busy = null;
      if (N.user !== who) return;
      rev = r.rev;
      wait = 0;
      if (!next) cache(done, 0);
      setState('ok');
      pump();
    } catch (e) {
      const lost = busy;
      busy = null;
      if (N.user !== who) return;
      if (e.status === 409) {
        next = null;
        rev = e.body.save ? e.body.save.rev : 0;
        N.save = e.body.save ? e.body.save.data : null;
        drop();
        setState('conflict');
      } else {
        next = next || lost;
        if (e.status === 401) return setState('auth');
        setState('err');
        wait = Math.min(30000, wait * 2 || 2000);
        timer = setTimeout(pump, wait);
      }
    }
  }
  /** The page is going away: send the newest save without waiting for an answer. */
  function flush() {
    const p = next || busy;
    if (!N.user || !p || N.state === 'conflict' || N.state === 'auth') return;
    api('PUT', 'save', { ...p, rev, sid }, { keepalive: true, signal: undefined }).then(
      (r) => {
        rev = Math.max(rev, r.rev);
        if (next === p) {
          next = null;
          cache(p, 0);
        }
      },
      () => {},
    );
  }
  /** The player accepted the newer farm from the other device. */
  const accept = () => setState('ok');

  /* ---------- បន្ទប់លេងជាមួយគ្នា ---------- */
  const RETRY = 18000;
  let ws = null,
    giveUp = 0,
    again = 0;
  function dial(hello) {
    const w = (ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws'));
    w.onopen = () => w.send(JSON.stringify(hello));
    w.onmessage = (e) => ws === w && hear(JSON.parse(e.data));
    w.onclose = () => {
      if (ws !== w) return;
      ws = null;
      if (!N.room) return fire('fail', 'offline');
      N.link = false;
      giveUp = giveUp || Date.now() + RETRY;
      if (Date.now() > giveUp) return end('lost');
      const back = { t: N.room.host ? 'host' : 'join', code: N.room.code };
      again = setTimeout(() => dial(back), 1200);
    };
  }
  function hear(m) {
    if (m.t === 'x') return N.room && fire('data', m.f, m.d);
    if (m.t === 'room') {
      const fresh = !N.room;
      N.room = { code: m.code, me: m.me, host: m.host, players: m.players };
      N.link = true;
      giveUp = 0;
      fire('room', fresh);
    } else if (m.t === 'players' && N.room) {
      const old = N.room.players;
      N.room.players = m.players;
      const gone = old.filter((p) => !m.players.some((q) => q.id === p.id));
      const came = m.players.filter((p) => !old.some((q) => q.id === p.id));
      fire('players', came, gone);
    } else if (m.t === 'err') {
      if (N.room) end(N.room.host ? 'lost' : 'host_left');
      else {
        hang();
        fire('fail', m.e);
      }
    } else if (m.t === 'closed') end(m.why);
  }
  function hang() {
    const w = ws;
    ws = null;
    clearTimeout(again);
    giveUp = 0;
    N.link = false;
    if (w) w.close();
  }
  function end(why) {
    const r = N.room;
    N.room = null;
    hang();
    fire('end', why, r);
  }
  const raw = (o) => ws && ws.readyState === 1 && ws.send(JSON.stringify(o));
  const open = (hello) => {
    hang();
    N.room = null;
    dial(hello);
  };
  function leave() {
    raw({ t: 'leave' });
    N.room = null;
    hang();
  }

  return Object.assign(N, {
    start,
    register: (n, p) => sign('register', n, p),
    login: (n, p) => sign('login', n, p),
    logout,
    push,
    flush,
    accept,
    isNew: () => rev === 0,
    host: () => open({ t: 'host' }),
    join: (code) => open({ t: 'join', code }),
    leave,
    send: (d) => raw({ t: 'x', d }),
  });
})();
