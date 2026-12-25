// Checks database.rules.json against the Firebase emulator: `npm test` starts it.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const HOST = process.env.FIREBASE_DATABASE_EMULATOR_HOST;
if (!HOST) throw new Error('Run this with `npm test`, which starts the Firebase emulator.');
const PROJECT = process.env.GCLOUD_PROJECT;

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
// The emulator accepts unsigned tokens, so tests can act as any player.
const as = (uid) => {
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: uid, user_id: uid, aud: PROJECT, iss: `https://securetoken.google.com/${PROJECT}`, iat: now, exp: now + 3600 };
  return `${b64({ alg: 'none', typ: 'JWT' })}.${b64(claims)}.`;
};
const call = async (uid, method, path, body) => {
  const auth = uid ? `&auth=${as(uid)}` : '';
  const r = await fetch(`http://${HOST}/${path}.json?ns=${PROJECT}-default-rtdb${auth}`, {
    method,
    headers: uid === null ? { Authorization: 'Bearer owner' } : {},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { ok: r.ok, status: r.status, body: await r.json() };
};
const yes = async (what, ...a) => assert.ok((await call(...a)).ok, `should be allowed: ${what}`);
const no = async (what, ...a) => assert.equal((await call(...a)).status, 401, `should be refused: ${what}`);
let count = 0;
const player = async (name = 'Player') => {
  const uid = `u${Date.now().toString(36)}${count++}`;
  await yes('new name', uid, 'PUT', `users/${uid}`, { name });
  return uid;
};
const A = 'a'.repeat(24),
  B = 'b'.repeat(24);
const save = (rev, base, sid = A, more) => ({ data: '{"v":1}', rev, base, sid, best: 0, ...more });

test('strangers see nothing', async () => {
  const a = await player();
  for (const path of ['', 'users', 'saves', 'rooms', `users/${a}`, `saves/${a}`]) {
    await no(`anonymous read of /${path}`, undefined, 'GET', path);
    if (!path.includes(a)) await no(`player read of /${path}`, a, 'GET', path);
  }
  await no('anonymous write', undefined, 'PUT', 'hello', 1);
  await no('write outside the known places', a, 'PUT', 'hello', 1);
});

test('names: own, once, sensible', async () => {
  const a = await player('ពូសុខ'),
    b = await player();
  assert.equal((await call(a, 'GET', `users/${a}/name`)).body, 'ពូសុខ');
  await no("reading another player's record", b, 'GET', `users/${a}`);
  await no('renaming', a, 'PUT', `users/${a}/name`, 'Other');
  await no('deleting', a, 'DELETE', `users/${a}`);
  await no("writing another player's record", b, 'PUT', 'users/somebody', { name: 'Evil' });
  for (const v of [{ name: 'x' }, { name: 7 }, { name: 'x'.repeat(41) }, { name: '<img>' }, { name: 'Good', admin: true }, {}])
    await no(`name record ${JSON.stringify(v).slice(0, 40)}`, 'fresh', 'PUT', 'users/fresh', v);
});

test('saves: only the owner, and never over newer progress', async () => {
  const a = await player(),
    b = await player(),
    at = `saves/${a}`;
  await yes('first save', a, 'PUT', at, save(1, 0));
  await no("another player's save: read", b, 'GET', at);
  await no("another player's save: write", b, 'PUT', at, save(2, 1, B));
  await yes('next save of the same page, even if an answer was lost', a, 'PUT', at, save(3, 0));
  await no('the same page repeating an older save', a, 'PUT', at, save(2, 0));
  await yes('a second device that loaded revision 3', a, 'PUT', at, save(4, 3, B));
  await no('the first page, which still has revision 3', a, 'PUT', at, save(5, 3));
  await no('the first page skipping ahead', a, 'PUT', at, save(9, 3));
  await no('deleting', a, 'DELETE', at);
  await no('editing one field', a, 'PUT', `${at}/rev`, 0);
  await yes('a record', a, 'PUT', at, save(5, 4, B, { best: 7 }));
  await no('a record that goes down', a, 'PUT', at, save(6, 5, B, { best: 3 }));
  await no('huge data', a, 'PUT', at, save(6, 5, B, { best: 7, data: 'x'.repeat(40001) }));
  await no('extra fields', a, 'PUT', at, save(6, 5, B, { best: 7, more: 1 }));
  assert.equal((await call(a, 'GET', at)).body.rev, 5);
});

test('rooms: the host runs it, guests only send their own moves', async () => {
  const [host, guest, other] = [await player('Host'), await player('Guest'), await player('Other')];
  const code = String(100000 + Math.floor(Math.random() * 900000)),
    room = `rooms/${code}`,
    me = { name: 'Guest', sid: 'page' };
  await no('joining a room that does not exist', guest, 'PUT', `${room}/members/${guest}`, me);
  await no('opening a room for somebody else', guest, 'PUT', room, { host });
  await no('a code that is not 6 digits', host, 'PUT', 'rooms/abc', { host });
  await yes('opening a room', host, 'PUT', room, { host });
  await no('taking over a room', other, 'PUT', room, { host: other });
  await no('closing a room as a guest', other, 'DELETE', room);
  await no('listing all rooms', other, 'GET', 'rooms');
  await yes('looking up the host of a known code', guest, 'GET', `${room}/host`);

  await no('joining under a false name', guest, 'PUT', `${room}/members/${guest}`, { ...me, name: 'Host' });
  await no('adding somebody else', other, 'PUT', `${room}/members/${guest}`, me);
  await yes('joining', guest, 'PUT', `${room}/members/${guest}`, me);
  await no('playing before the host gave a seat', guest, 'PUT', `${room}/up/${guest}`, '{}');
  await no('watching before the host gave a seat', guest, 'GET', `${room}/down`);
  await no('giving oneself a seat', guest, 'PUT', `${room}/seats/${guest}`, 2);
  await yes('host reads who wants in', host, 'GET', `${room}/members`);
  await yes('host gives a seat', host, 'PATCH', room, { seats: { [guest]: 2, [other]: -1 }, roster: '[]' });

  await yes('host sends the farm', host, 'PUT', `${room}/down`, '{}');
  await yes('guest reads the farm', guest, 'GET', `${room}/down`);
  await no('guest changes the farm', guest, 'PUT', `${room}/down`, '{}');
  await yes('guest sends moves', guest, 'PUT', `${room}/up/${guest}`, '{}');
  await no('guest sends oversized moves', guest, 'PUT', `${room}/up/${guest}`, 'x'.repeat(8001));
  await yes('host reads moves', host, 'GET', `${room}/up`);
  await no('somebody turned away watches', other, 'GET', `${room}/down`);
  await no('somebody turned away plays', other, 'PUT', `${room}/up/${other}`, '{}');
  await no("moves in another player's name", other, 'PUT', `${room}/up/${guest}`, '{}');
  await no('guest reads the whole room', guest, 'GET', room);

  await yes('guest leaves', guest, 'DELETE', `${room}/members/${guest}`);
  await yes('host closes the room', host, 'DELETE', room);
});
