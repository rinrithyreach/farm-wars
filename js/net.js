/*
 * ការតភ្ជាប់ទៅ Firebase៖ គណនី ការរក្សាទុក និងបន្ទប់លេងជាមួយគ្នា។
 * Accounts, cloud saves and co-op rooms on Firebase. Knows nothing about the game rules (those are in game.js).
 * If Firebase cannot be reached `online` stays false and the game keeps saving in the browser.
 * What each player may read and write is decided by database.rules.json, not by this file.
 */
const Net = (() => {
  // Public by design: this only tells the page which project to talk to.
  const CONFIG = {
    apiKey: 'AIzaSyBZCq6uau78kzom1UFmwqYXLtc4f4I4lOs',
    authDomain: 'farm-wars-6f424.firebaseapp.com',
    databaseURL: 'https://farm-wars-6f424-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'farm-wars-6f424',
    appId: '1:816248358152:web:9669e2c5796363d28498bd',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';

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
  const fault = (code) => Object.assign(new Error(code), { code });
  const sleep = (ms) => new Promise((f) => setTimeout(f, ms));
  const within = (p, ms) => Promise.race([p, sleep(ms).then(() => Promise.reject(fault('offline')))]);
  const parse = (s) => {
    try {
      return JSON.parse(s);
    } catch (e) {
      return null;
    }
  };

  /* ---------- គណនី ---------- */
  let app = null,
    A = null, // the auth module
    auth = null;
  async function start() {
    try {
      const [core, mod] = await within(Promise.all([import(SDK + 'app.js'), import(SDK + 'auth.js')]), 8000);
      A = mod;
      app = core.initializeApp(CONFIG);
      auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] });
      await within(auth.authStateReady(), 8000);
    } catch (e) {
      return;
    }
    N.online = true;
    // One lost answer must not make a signed-in player look signed out, and play on without the account.
    const again = (e) => (e.code === 'offline' || e.code === 'server' ? sleep(1000).then(() => enter()) : Promise.reject(e));
    if (auth.currentUser)
      await enter()
        .catch(again)
        .catch(() => (N.user = null));
  }

  /** Names may use any script. Returns null when the name is not acceptable. */
  function cleanName(raw) {
    // Khmer keyboards insert zero-width spaces: drop them, or two names could look identical.
    const name = raw
      .normalize('NFKC')
      .replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const size = [...name].length;
    return size >= 2 && size <= 20 && /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_. -]*$/u.test(name) ? name : null;
  }
  // Firebase wants an email address, players only have a name. The address is made from the name,
  // is never shown, and belongs to this project's own domain, so no mail can reach a stranger.
  async function address(name) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name.toLowerCase()));
    const hex = Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 40)}@players.${CONFIG.authDomain}`;
  }
  const CODES = {
    'auth/email-already-in-use': 'name_taken',
    'auth/invalid-credential': 'bad_login',
    'auth/user-not-found': 'bad_login',
    'auth/wrong-password': 'bad_login',
    'auth/weak-password': 'bad_password',
    'auth/password-does-not-meet-requirements': 'bad_password',
    'auth/too-many-requests': 'rate',
    'auth/network-request-failed': 'offline',
  };
  async function sign(neu, raw, password) {
    const name = cleanName(raw);
    if (!name) throw fault(neu ? 'bad_name' : 'bad_login');
    if (neu && (password.length < 8 || password.length > 128)) throw fault('bad_password');
    try {
      const mail = await address(name);
      const login = () => A.signInWithEmailAndPassword(auth, mail, password);
      if (!neu) await login();
      else
        await A.createUserWithEmailAndPassword(auth, mail, password).catch(async (e) => {
          if (e.code !== 'auth/email-already-in-use') throw e;
          // It may be the player's own account, left half-made by an earlier try: then the password fits.
          await login().catch((x) => {
            throw CODES[x.code] === 'bad_login' ? e : x;
          });
        });
    } catch (e) {
      if (!CODES[e.code]) console.error(e);
      throw fault(CODES[e.code] || 'server');
    }
    await enter(name);
  }
  // Loads the signed-in player. `typed` is the name from the form, if there was one.
  async function enter(typed) {
    const id = auth.currentUser.uid;
    let [name, srv] = await Promise.all([read(`users/${id}/name`, id), read(`saves/${id}`, id)]);
    if (!name) {
      // A new account, or one whose first write never arrived.
      if (!typed) throw fault('signed_out');
      await write(`users/${id}`, { name: typed }, id);
      name = typed;
    }
    N.user = { id, name, best: srv ? srv.best : 0 };
    reconcile(srv);
  }
  async function logout() {
    leave();
    // Give the last save a moment to arrive before the session ends.
    for (let i = 0; i < 30 && (busy || next) && N.state !== 'auth'; i++) await sleep(100);
    const c = cached();
    if (c && !c.dirty) drop();
    clearTimeout(timer);
    next = null;
    N.user = N.save = null;
    N.state = 'ok';
    await A.signOut(auth);
  }

  /* ---------- ទិន្នន័យ ---------- */
  // Saves go over plain https. Only co-op rooms hold a live connection, because the free plan allows 100.
  async function token(id) {
    // Another tab may have signed out, or signed in as somebody else.
    if (!auth.currentUser || auth.currentUser.uid !== id) throw fault('signed_out');
    try {
      return (pass = await auth.currentUser.getIdToken());
    } catch (e) {
      throw fault(e.code === 'auth/network-request-failed' ? 'offline' : 'signed_out');
    }
  }
  const place = (path, tok, more = '') => `${CONFIG.databaseURL}/${path}.json?auth=${tok}${more}`;
  async function ask(url, opt) {
    let r;
    try {
      r = await fetch(url, { signal: AbortSignal.timeout(12000), ...opt });
    } catch (e) {
      throw fault('offline');
    }
    if (r.status === 401 || r.status === 403) throw fault('denied');
    if (!r.ok) throw fault('server');
    return r.status === 204 ? null : r.json();
  }
  const read = async (path, id) => ask(place(path, await token(id)));
  const write = async (path, v, id) =>
    ask(place(path, await token(id), '&print=silent'), { method: 'PUT', body: JSON.stringify(v) });

  /* ---------- រក្សាទុកស្វ័យប្រវត្តិ ---------- */
  // One id for each page load. The rules use it to tell this page's own saves from another device's.
  const sid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
  let base = 0, // newest revision known to be stored
    rev = 0, // number of our newest save
    next = null,
    busy = null,
    timer = 0,
    wait = 0,
    pass = ''; // newest token, for the save that is sent while the page closes
  // Every save is also kept in this browser until Firebase confirms it, so nothing is lost offline.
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
      localStorage.setItem(key(), JSON.stringify({ data: p.data, best: p.best, rev: p.rev, base, sid, dirty }));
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
  const record = (p) => ({ data: JSON.stringify(p.data), rev: p.rev, base, sid, best: p.best });

  function reconcile(srv) {
    const c = cached();
    base = rev = srv ? srv.rev : 0;
    next = null;
    N.state = 'ok';
    N.save = srv ? parse(srv.data) : null;
    // Unsent progress continues the stored farm: same base, or written later by the same page.
    if (c && c.dirty && (c.base === base || (srv && c.sid === srv.sid && c.rev > srv.rev))) push(c.data, c.best);
    else drop();
  }
  function push(data, best = 0) {
    if (!N.user || N.state === 'conflict') return;
    N.save = data;
    if (best > N.user.best) N.user.best = best;
    next = { data, best: N.user.best, rev: ++rev };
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
    let e = null;
    try {
      await write(`saves/${who.id}`, record(busy), who.id);
    } catch (x) {
      e = x.code === 'denied' ? await refused(who, busy).catch((y) => y) : x;
    }
    const done = busy;
    busy = null;
    if (N.user !== who) return;
    if (!e) {
      base = Math.max(base, done.rev);
      wait = 0;
      if (!next) cache(done, 0);
      setState('ok');
      return pump();
    }
    if (e.code === 'conflict') {
      next = null;
      base = rev = e.save.rev;
      N.save = parse(e.save.data);
      drop();
      return setState('conflict');
    }
    next = next || done;
    if (e.code === 'signed_out' || e.code === 'denied') return setState('auth');
    setState('err');
    wait = Math.min(30000, wait * 2 || 2000);
    timer = setTimeout(pump, wait);
  }
  // The rules turned a save down: find out why by looking at what is stored.
  async function refused(who, p) {
    const srv = await read(`saves/${who.id}`, who.id);
    if (srv && srv.sid === sid) {
      // Ours: an earlier answer was lost, or the save sent by flush() overtook this one.
      base = Math.max(base, srv.rev);
      return srv.rev >= p.rev ? null : fault('server');
    }
    if (srv && srv.rev !== base) return Object.assign(fault('conflict'), { save: srv });
    return fault('server');
  }
  /** The page is going away: send the newest save without waiting for an answer. */
  function flush() {
    const p = next || busy;
    if (!N.user || !p || !pass || N.state === 'conflict' || N.state === 'auth') return;
    // A PUT needs a permission check first (CORS), and a closing page has no time for that. A plain POST does not.
    const url = place(`saves/${N.user.id}`, pass, '&print=silent&x-http-method-override=PUT');
    fetch(url, { method: 'POST', body: JSON.stringify(record(p)), keepalive: true }).catch(() => {});
  }
  /** The player accepted the newer farm from the other device. */
  const accept = () => setState('ok');

  /* ---------- បន្ទប់លេងជាមួយគ្នា ---------- */
  // rooms/<code>: host (its uid) · members (guests announce themselves) · seats (the host gives each guest
  // a number, -1 = full) · roster (who is here) · down (host -> guests) · up/<uid> (guest -> host).
  // Firebase removes the room when the host's connection ends, and a guest's entry when the guest's ends.
  const RETRY = 18000, // how long a dropped player's place is kept
    SEATS = 3;
  let M = null, // the database module
    db = null,
    up = false, // is the live connection open
    cur = null, // the room this page is in or entering
    flying = 0; // packets sent but not yet confirmed
  const ref = (path) => M.ref(db, path);
  const inRoom = (path) => ref(`rooms/${cur.code}/${path}`);
  const quiet = (p) => p.catch(() => {});

  async function connect(s) {
    try {
      if (!M) {
        M = await within(import(SDK + 'database.js'), 12000);
        db = M.getDatabase(app);
        M.onValue(ref('.info/connected'), (v) => {
          up = v.val() === true;
          if (!cur) return;
          // Firebase forgets the clean-up orders of a connection that ended: give them again.
          if (!up && cur.host) cur.alive = false;
          // It never answers an order that was on its way either, so do not keep waiting for that one.
          if (!up) cur.busy = null;
          if (up && cur.enroll) cur.enroll();
          relink();
        });
      } else M.goOnline(db);
      for (let i = 0; !up; i++) {
        if (cur !== s) return false;
        if (i > 100) throw fault('offline');
        await sleep(100);
      }
    } catch (e) {
      stop(s, 'offline');
      return false;
    }
    return cur === s;
  }
  const begin = (host, code) => {
    if (cur) leave();
    N.room = null;
    flying = 0;
    return (cur = { host, code, offs: [], timers: new Set(), people: new Map(), full: new Set(), queue: [], sent: 0, alive: false, timer: 0 });
  };
  const later = (s, ms, fn) => {
    const t = setTimeout(() => {
      s.timers.delete(t);
      if (cur === s) fn();
    }, ms);
    s.timers.add(t);
    return t;
  };
  // Listens to a path for as long as we are in the room. A listener that loses its permission,
  // for example while the host reconnects, is put back.
  function watch(s, path, fn, how = 'onValue') {
    let off = () => {};
    const go = () => {
      off();
      off = M[how](
        inRoom(path),
        (v) => cur === s && fn(v),
        () => later(s, 1000, go),
      );
    };
    s.offs.push(() => off());
    go();
  }
  /** Stops everything about room s. */
  function shut(s) {
    if (cur !== s) return;
    s.offs.forEach((f) => f());
    s.timers.forEach(clearTimeout);
    clearTimeout(s.timer);
    cur = null;
    N.room = null;
    N.link = false;
  }
  // Frees the live connection, unless a new room was opened meanwhile.
  const idle = () => !cur && db && M.goOffline(db);
  function stop(s, why) {
    if (cur !== s) return;
    const r = N.room;
    shut(s);
    idle();
    if (r) fire('end', why, r);
    else fire('fail', why);
  }
  // The link is up when we are connected and, for a guest, the host is there too.
  function relink() {
    const s = cur,
      now = up && s.alive;
    if (s.host && up && !s.alive && s.open) return publish(s);
    if (now === N.link || !N.room) return;
    N.link = now;
    clearTimeout(s.timer);
    if (now) {
      flying = 0;
      fire('room', false);
    } else s.timer = setTimeout(() => stop(s, s.host ? 'lost' : 'host_left'), RETRY);
  }

  /* ម្ចាស់បន្ទប់ */
  const people = (s) => [{ id: 1, name: N.user.name, on: true }, ...[...s.people.values()].map(({ id, name, on }) => ({ id, name, on }))];
  const roster = (s) => ({
    seats: Object.fromEntries([...s.people].map(([uid, p]) => [uid, p.id])),
    roster: JSON.stringify([
      { id: 1, name: N.user.name, on: true },
      ...[...s.people].map(([uid, p]) => ({ uid, id: p.id, name: p.name, on: p.on })),
    ]),
  });
  async function publish(s) {
    if (s.busy) return;
    const turn = (s.busy = {});
    try {
      await M.onDisconnect(ref(`rooms/${s.code}`)).remove();
      if (s.busy !== turn) return;
      await M.update(ref(`rooms/${s.code}`), { host: N.user.id, ...roster(s) });
      if (s.busy !== turn) return;
    } catch (e) {
      if (cur === s && s.busy === turn) later(s, 1200, () => relink());
      return;
    } finally {
      if (s.busy === turn) s.busy = null;
    }
    if (cur !== s) return;
    s.alive = true;
    relink();
  }
  async function host() {
    const s = begin(true, '');
    if (!(await connect(s))) return;
    for (let i = 0; ; i++) {
      s.code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
      try {
        // Refused if somebody else already has this number.
        await within(M.set(ref(`rooms/${s.code}`), { host: N.user.id }), 10000);
        await within(M.onDisconnect(ref(`rooms/${s.code}`)).remove(), 10000);
        break;
      } catch (e) {
        if (cur !== s) return;
        if (e.code === 'offline') return stop(s, 'offline');
        if (i >= 4) return stop(s, 'server');
      }
    }
    if (cur !== s) return;
    s.open = s.alive = N.link = true;
    N.room = { code: s.code, me: 1, host: true, players: people(s) };
    // Gone while we are connected: Firebase only now noticed that an earlier connection had ended.
    watch(s, 'host', (v) => {
      s.alive = v.exists();
      relink();
    });
    watch(s, 'members', (v) => seat(s, v.val() || {}));
    const got = (v) => {
      const p = s.people.get(v.key),
        m = parse(v.val());
      if (!p || !m || m.n === p.n || !Array.isArray(m.q)) return;
      p.n = m.n;
      for (const d of m.q.slice(0, 60)) {
        if (d === 'bye') return unseat(s, v.key);
        fire('data', p.id, d);
      }
    };
    watch(s, 'up', got, 'onChildAdded');
    watch(s, 'up', got, 'onChildChanged');
    fire('room', true);
  }
  function seat(s, members) {
    let news = false;
    for (const [uid, m] of Object.entries(members)) {
      const p = s.people.get(uid);
      if (p) {
        if (!p.on) news = p.on = true;
        clearTimeout(p.timer);
      } else if (s.people.size < SEATS) {
        const used = [...s.people.values()].map((q) => q.id);
        const id = [2, 3, 4].find((n) => !used.includes(n));
        s.people.set(uid, { id, name: cleanName(String(m.name)) || '?', on: true, n: '', timer: 0 });
        news = true;
      } else {
        s.full.add(uid);
        quiet(M.set(inRoom('seats/' + uid), -1));
      }
    }
    // Turned away earlier and gone now: they may try again.
    for (const uid of s.full)
      if (!members[uid]) {
        s.full.delete(uid);
        quiet(M.remove(inRoom('seats/' + uid)));
      }
    for (const [uid, p] of s.people)
      if (p.on && !members[uid]) {
        p.on = false;
        p.timer = later(s, RETRY, () => unseat(s, uid));
        news = true;
      }
    if (news) announce(s);
  }
  function unseat(s, uid) {
    if (s.people.delete(uid)) announce(s);
    quiet(M.update(ref(`rooms/${s.code}`), { ['seats/' + uid]: null, ['up/' + uid]: null, ['members/' + uid]: null }));
  }
  function announce(s) {
    quiet(M.update(ref(`rooms/${s.code}`), roster(s)));
    players(people(s));
  }
  function players(now) {
    const old = N.room.players;
    N.room.players = now;
    const gone = old.filter((p) => !now.some((q) => q.id === p.id));
    const came = now.filter((p) => !old.some((q) => q.id === p.id));
    fire('players', came, gone);
  }

  /* អ្នកចូលបន្ទប់ */
  async function join(code) {
    const s = begin(false, code);
    if (!(await connect(s))) return;
    const id = N.user.id;
    let owner;
    try {
      owner = (await within(M.get(inRoom('host')), 10000)).val();
    } catch (e) {
      return stop(s, 'offline');
    }
    if (cur !== s) return;
    if (!owner) return stop(s, 'no_room');
    if (owner === id) return stop(s, 'own_room');
    const slow = later(s, 12000, () => stop(s, 'silent'));
    const enroll = async () => {
      if (s.busy || s.over || !up) return;
      const turn = (s.busy = {});
      try {
        await M.onDisconnect(inRoom('members/' + id)).remove();
        if (s.busy !== turn) return;
        await M.set(inRoom('members/' + id), { name: N.user.name, sid });
        s.in = true;
      } catch (e) {
        if (s.busy === turn) later(s, 1200, enroll);
      } finally {
        if (s.busy === turn) s.busy = null;
      }
    };
    s.enroll = enroll;
    watch(s, 'host', (v) => {
      s.alive = v.val() === owner;
      relink();
    });
    watch(s, 'members/' + id, (v) => {
      if (v.child('sid').val() === sid) return;
      // Nobody there yet, or an older page of this account, which will step aside.
      if (!v.exists() || !s.in) return enroll();
      // This account joined from a newer page: leave the place to that one.
      quiet(M.onDisconnect(inRoom('members/' + id)).cancel());
      stop(s, 'replaced');
    });
    watch(s, 'seats/' + id, (v) => {
      if (v.val() === -1 && !N.room && !s.over) {
        s.over = true;
        const bye = () => stop(s, 'full');
        return M.remove(inRoom('members/' + id)).then(bye, bye);
      }
      if (!(v.val() > 0) || s.tuned) return;
      s.tuned = true;
      watch(s, 'roster', (r) => {
        const list = parse(r.val());
        if (!Array.isArray(list)) return;
        const mine = list.find((p) => p.uid === id);
        if (!mine) return;
        const all = list.map((p) => ({ id: p.id, name: String(p.name), on: !!p.on }));
        if (N.room) {
          players(all);
          if (N.room.me !== mine.id) {
            N.room.me = mine.id;
            fire('room', false);
          }
          return;
        }
        clearTimeout(slow);
        N.room = { code, me: mine.id, host: false, players: all };
        N.link = up && s.alive;
        fire('room', true);
      });
      watch(s, 'down', (d) => {
        const m = parse(d.val());
        if (!m) return;
        if (m.bye) return stop(s, 'host_left');
        if (N.room) fire('data', 1, m);
      });
    });
  }

  /* ផ្ញើ */
  /** False while the connection is too slow to take more: the caller should skip this round. */
  const clear = () => N.link && flying < 20;
  const put = (path, v) => {
    flying++;
    const done = () => flying > 0 && flying--;
    M.set(inRoom(path), JSON.stringify(v)).then(done, done);
  };
  function send(d) {
    const s = cur;
    if (!s || !N.room) return;
    if (s.host) return N.link && put('down', d);
    // Guests: moves replace each other, everything else is kept in order.
    const last = s.queue.at(-1);
    if (last && last.k === 'm' && d && d.k === 'm') s.queue.pop();
    s.queue.push(d);
    if (s.queue.length > 60) s.queue.shift();
    drain(s);
  }
  function drain(s) {
    if (s.wait || !s.queue.length) return;
    const now = Date.now(),
      rest = 60 - (now - s.sent);
    if (rest > 0 || !clear()) {
      s.wait = true;
      later(s, Math.max(20, rest), () => {
        s.wait = false;
        drain(s);
      });
      return;
    }
    s.sent = now;
    s.count = (s.count || 0) + 1;
    put('up/' + N.user.id, { n: sid + s.count, q: s.queue.splice(0) });
  }
  function leave() {
    const s = cur;
    if (!s) return;
    const all = [];
    if (up && s.code)
      if (s.host) all.push(M.set(inRoom('down'), '{"bye":1}'), M.remove(ref(`rooms/${s.code}`)));
      else {
        if (s.tuned) all.push(M.set(inRoom('up/' + N.user.id), JSON.stringify({ n: sid + 'bye', q: ['bye'] })));
        all.push(M.remove(inRoom('members/' + N.user.id)));
      }
    shut(s);
    Promise.race([Promise.allSettled(all), sleep(1500)]).then(idle);
  }

  return Object.assign(N, {
    start,
    register: (n, p) => sign(true, n, p),
    login: (n, p) => sign(false, n, p),
    logout,
    push,
    flush,
    accept,
    isNew: () => base === 0,
    host,
    join,
    leave,
    send,
    clear,
  });
})();
