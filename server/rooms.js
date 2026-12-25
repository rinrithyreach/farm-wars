import { randomInt } from 'node:crypto';
import { limiter } from './auth.js';

const MAX_PLAYERS = 4,
  MAX_ROOMS = 500,
  RATE = 80, // messages a second one player may send
  MAX_LAG = 512 * 1024; // bytes queued for a slow player before updates are skipped

/**
 * Co-op rooms. The host's browser runs the farm; the server only checks who is in which room
 * and passes messages between the host and the guests.
 */
export function createRooms({ grace = 20_000 } = {}) {
  const rooms = new Map(); // code -> { code, host, members: Map<id, member> }
  const tries = limiter(20, 60_000);

  const send = (m, msg) => {
    if (m.ws && m.ws.readyState === 1) m.ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg));
  };
  const roster = (room) => [...room.members.values()].map((m) => ({ id: m.id, name: m.name, on: !!m.ws }));
  const tellAll = (room) => {
    const msg = JSON.stringify({ t: 'players', players: roster(room) });
    for (const m of room.members.values()) send(m, msg);
  };
  const welcome = (room, m) => {
    send(m, { t: 'room', code: room.code, me: m.id, host: m === room.host, players: roster(room) });
    tellAll(room);
  };
  const cut = (m, why) => {
    clearTimeout(m.timer);
    const ws = m.ws;
    send(m, { t: 'closed', why });
    m.ws = null;
    if (ws) ws.close(1000);
  };
  const close = (room) => {
    rooms.delete(room.code);
    for (const m of room.members.values()) if (m !== room.host) cut(m, 'host_left');
    clearTimeout(room.host.timer);
  };
  const leave = (room, m) => {
    clearTimeout(m.timer);
    if (m === room.host) return close(room);
    room.members.delete(m.id);
    tellAll(room);
  };
  const attach = (room, m, ws) => {
    if (m.ws && m.ws !== ws) cut(m, 'replaced');
    clearTimeout(m.timer);
    m.ws = ws;
    welcome(room, m);
  };

  function connect(ws, user) {
    let room = null,
      me = null,
      count = 0,
      since = Date.now();
    const fail = (e) => ws.send(JSON.stringify({ t: 'err', e }));

    function enter(msg) {
      const uid = user.id;
      if (msg.t === 'host') {
        const old = [...rooms.values()].find((r) => r.host.uid === uid);
        if (old && old.code === msg.code) {
          room = old;
          me = old.host;
          return attach(room, me, ws);
        }
        if (msg.code) return fail('no_room');
        if (old) {
          cut(old.host, 'replaced');
          close(old);
        }
        if (rooms.size >= MAX_ROOMS) return fail('busy');
        let code;
        do code = String(randomInt(100_000, 1_000_000));
        while (rooms.has(code));
        me = { id: 1, uid, name: user.name, ws, timer: 0 };
        room = { code, host: me, members: new Map([[1, me]]) };
        rooms.set(code, room);
        return welcome(room, me);
      }
      if (tries.blocked(uid)) return fail('rate');
      const found = rooms.get(String(msg.code));
      if (!found) {
        tries.hit(uid);
        return fail('no_room');
      }
      if (found.host.uid === uid) return fail('own_room');
      const back = [...found.members.values()].find((m) => m.uid === uid);
      if (!back && found.members.size >= MAX_PLAYERS) return fail('full');
      room = found;
      if (back) me = back;
      else {
        let id = 2;
        while (room.members.has(id)) id++;
        me = { id, uid, name: user.name, ws: null, timer: 0 };
        room.members.set(id, me);
      }
      attach(room, me, ws);
    }

    ws.on('message', (raw, binary) => {
      const now = Date.now();
      if (now - since > 1000) {
        since = now;
        count = 0;
      }
      if (++count > RATE || binary) return ws.close(1008);
      const text = raw.toString();
      let msg;
      try {
        msg = JSON.parse(text);
      } catch {
        return ws.close(1008);
      }
      if (!msg || typeof msg !== 'object') return ws.close(1008);
      if (!me) {
        if (msg.t === 'host' || msg.t === 'join') enter(msg);
        return;
      }
      if (me.ws !== ws) return;
      if (msg.t === 'leave') {
        me.ws = null;
        leave(room, me);
        ws.close(1000);
      } else if (msg.t === 'x') {
        if (me !== room.host) return send(room.host, { t: 'x', f: me.id, d: msg.d });
        for (const m of room.members.values())
          if (m !== me && m.ws && m.ws.bufferedAmount < MAX_LAG) send(m, text);
      }
    });
    ws.on('close', () => {
      if (!me || me.ws !== ws) return;
      // Phones drop connections all the time: hold the place for a while.
      me.ws = null;
      tellAll(room);
      const m = me,
        r = room;
      m.timer = setTimeout(() => leave(r, m), grace);
      m.timer.unref();
    });
    ws.on('error', () => {});
  }

  return { connect, size: () => rooms.size };
}
