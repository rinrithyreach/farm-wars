import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDb(dir) {
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(join(dir, 'game.db'));
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      key TEXT NOT NULL UNIQUE,
      pass TEXT NOT NULL,
      best INTEGER NOT NULL DEFAULT 0,
      created INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS saves (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data TEXT,
      rev INTEGER NOT NULL,
      sid TEXT NOT NULL,
      seq INTEGER NOT NULL,
      updated INTEGER NOT NULL
    );
  `);

  const q = {
    addUser: db.prepare('INSERT INTO users (name, key, pass, created) VALUES (?, ?, ?, ?)'),
    byKey: db.prepare('SELECT * FROM users WHERE key = ?'),
    addSession: db.prepare('INSERT INTO sessions (hash, user_id, expires) VALUES (?, ?, ?)'),
    bySession: db.prepare(
      'SELECT u.*, s.expires FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires > ?',
    ),
    dropSession: db.prepare('DELETE FROM sessions WHERE hash = ?'),
    dropExpired: db.prepare('DELETE FROM sessions WHERE expires <= ?'),
    getSave: db.prepare('SELECT data, rev, sid, seq FROM saves WHERE user_id = ?'),
    putSave: db.prepare(`
      INSERT INTO saves (user_id, data, rev, sid, seq, updated) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (user_id) DO UPDATE SET
        data = excluded.data, rev = excluded.rev, sid = excluded.sid,
        seq = excluded.seq, updated = excluded.updated
    `),
    setBest: db.prepare('UPDATE users SET best = max(best, ?) WHERE id = ?'),
  };

  const getSave = (userId) => {
    const r = q.getSave.get(userId);
    return r ? { data: JSON.parse(r.data), rev: r.rev, sid: r.sid, seq: r.seq } : null;
  };

  return {
    /** Returns the new user, or null if the name is taken. */
    addUser(name, key, pass) {
      try {
        q.addUser.run(name, key, pass, Date.now());
      } catch (e) {
        if (/UNIQUE/.test(e.message)) return null;
        throw e;
      }
      return q.byKey.get(key);
    },
    userByKey: (key) => q.byKey.get(key),
    addSession: (hash, userId, expires) => q.addSession.run(hash, userId, expires),
    userBySession: (hash) => q.bySession.get(hash, Date.now()),
    dropSession: (hash) => q.dropSession.run(hash),
    dropExpired: () => q.dropExpired.run(Date.now()),
    getSave,

    /**
     * Stores a save. A page that did not write the current revision must name it in `rev`,
     * so a stale tab or a second device can never overwrite newer progress.
     * `sid` identifies one page load and `seq` orders its writes, which makes retries safe.
     */
    putSave(userId, { data, rev, sid, seq, best }) {
      const cur = q.getSave.get(userId);
      if (cur && cur.sid === sid) {
        if (seq <= cur.seq) return { ok: true, rev: cur.rev };
      } else if ((cur ? cur.rev : 0) !== rev) {
        return { ok: false, save: getSave(userId) };
      }
      const next = (cur ? cur.rev : 0) + 1;
      q.putSave.run(userId, JSON.stringify(data), next, sid, seq, Date.now());
      if (best > 0) q.setBest.run(best, userId);
      return { ok: true, rev: next };
    },
    close: () => db.close(),
  };
}
