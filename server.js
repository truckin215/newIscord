'use strict';

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');
const HISTORY_PAGE = 50;
const MAX_MESSAGE = 2000;

const AVATAR_COLORS = ['#4f8cff', '#3ba55d', '#faa61a', '#ed4245', '#eb459e', '#9b59b6', '#1abc9c', '#e67e22'];

/* ------------------------------------------------------------------ */
/* Storage: a single JSON file, written atomically and debounced.      */
/* ------------------------------------------------------------------ */

let db = { meta: {}, users: {}, sessions: {}, servers: {}, channels: {}, messages: {} };

function loadDb() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    db = { ...db, ...JSON.parse(raw) };
  } catch (err) {
    if (err.code === 'ENOENT') return;
    console.error(`Could not read ${DATA_FILE}: ${err.message}`);
    console.error('Fix or move that file, then start again. (Refusing to overwrite it.)');
    process.exit(1);
  }
}

let saveTimer = null;
function saveSoon() {
  if (saveTimer) return;
  saveTimer = setTimeout(saveNow, 400);
}
function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = null;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DATA_FILE);
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

class UserError extends Error {}
const fail = (msg) => { throw new UserError(msg); };

// Time-sortable ids: base36 timestamp + random suffix.
const newId = () => Date.now().toString(36).padStart(9, '0') + crypto.randomBytes(4).toString('hex');
const newInvite = () => crypto.randomBytes(4).toString('base64url');

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}
function checkPassword(password, user) {
  const { hash } = hashPassword(password, user.salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(user.hash, 'hex'));
}

const findUserByName = (name) =>
  Object.values(db.users).find((u) => u.username.toLowerCase() === String(name).toLowerCase());

const publicUser = (u) => ({ id: u.id, username: u.username, color: u.color, createdAt: u.createdAt });

function lastMessageId(channelId) {
  const list = db.messages[channelId];
  return list && list.length ? list[list.length - 1].id : null;
}

const channelView = (c) => ({
  id: c.id,
  serverId: c.serverId || null,
  name: c.name || null,
  type: c.type,
  participants: c.participants || null,
  lastMessageId: lastMessageId(c.id),
  icon: c.icon || null,
});

const serverView = (s) => ({
  id: s.id,
  name: s.name,
  ownerId: s.ownerId,
  isDefault: s.id === db.meta.lobbyId,
  inviteCode: s.inviteCode,
  members: s.members,
  channels: s.channels.map((id) => channelView(db.channels[id])),
});

const userServers = (uid) => Object.values(db.servers).filter((s) => s.members.includes(uid));

function normalizeChannelName(name) {
  const n = String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-_]/g, '')
    .replace(/-+/g, '-')
    .slice(0, 32);
  if (!n) fail('Channel name needs at least one letter or number.');
  return n;
}

function makeServer(name, ownerId) {
  const server = {
    id: newId(),
    name,
    ownerId,
    inviteCode: newInvite(),
    members: [ownerId],
    channels: [],
    createdAt: Date.now(),
  };
  db.servers[server.id] = server;
  for (const chName of ['general', 'random']) {
    const ch = { id: newId(), serverId: server.id, name: chName, type: 'text', createdAt: Date.now() };
    db.channels[ch.id] = ch;
    server.channels.push(ch.id);
  }
  return server;
}

/** Returns the channel if `uid` may read/write it, otherwise throws. */
function accessibleChannel(uid, channelId) {
  const ch = db.channels[channelId];
  if (!ch) fail('That channel no longer exists.');
  if (ch.type === 'dm') {
    if (!ch.participants.includes(uid)) fail('No access to that conversation.');
  } else {
    const server = db.servers[ch.serverId];
    if (!server || !server.members.includes(uid)) fail('You are not a member of that server.');
  }
  return ch;
}

const roomsFor = (ch) => (ch.type === 'dm' ? ch.participants.map((p) => 'u:' + p) : ['s:' + ch.serverId]);

function findMessage(channelId, messageId) {
  const list = db.messages[channelId] || [];
  const idx = list.findIndex((m) => m.id === messageId);
  if (idx === -1) fail('Message not found.');
  return { list, idx, msg: list[idx] };
}

/* ------------------------------------------------------------------ */
/* HTTP: auth endpoints + static client                                */
/* ------------------------------------------------------------------ */

loadDb();

const app = express();
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function issueSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  db.sessions[token] = user.id;
  saveSoon();
  return { token, user: publicUser(user) };
}

app.post('/api/register', (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  if (!/^[A-Za-z0-9_.]{2,32}$/.test(username))
    return res.status(400).json({ error: 'Usernames are 2–32 characters: letters, numbers, _ and . only.' });
  if (password.length < 6) return res.status(400).json({ error: 'Passwords need at least 6 characters.' });
  if (findUserByName(username)) return res.status(409).json({ error: 'That username is taken.' });

  const { salt, hash } = hashPassword(password);
  const user = {
    id: newId(),
    username,
    salt,
    hash,
    color: AVATAR_COLORS[Object.keys(db.users).length % AVATAR_COLORS.length],
    createdAt: Date.now(),
  };
  db.users[user.id] = user;

  // Everyone lands in a shared starter server so there is someone to talk to.
  let lobby = db.servers[db.meta.lobbyId];
  if (!lobby) {
    lobby = makeServer('Town Square', user.id);
    db.meta.lobbyId = lobby.id;
  } else if (!lobby.members.includes(user.id)) {
    lobby.members.push(user.id);
    io.to('s:' + lobby.id).emit('member:join', { serverId: lobby.id, user: publicUser(user) });
  }

  res.json(issueSession(user));
});

app.post('/api/login', (req, res) => {
  const user = findUserByName(req.body?.username || '');
  if (!user || !checkPassword(String(req.body?.password || ''), user))
    return res.status(401).json({ error: 'Wrong username or password.' });
  res.json(issueSession(user));
});

app.post('/api/logout', (req, res) => {
  const token = req.get('authorization')?.replace(/^Bearer /, '');
  if (token && db.sessions[token]) {
    delete db.sessions[token];
    saveSoon();
  }
  res.json({ ok: true });
});

/* ------------------------------------------------------------------ */
/* Realtime                                                            */
/* ------------------------------------------------------------------ */

const httpServer = http.createServer(app);
const io = new Server(httpServer, { maxHttpBufferSize: 128 * 1024 });

const onlineCounts = new Map(); // userId -> open socket count

io.use((socket, next) => {
  const uid = db.sessions[socket.handshake.auth?.token];
  if (!uid || !db.users[uid]) return next(new Error('unauthorized'));
  socket.data.userId = uid;
  next();
});

io.on('connection', (socket) => {
  const uid = socket.data.userId;
  const me = db.users[uid];

  socket.join('u:' + uid);
  for (const s of userServers(uid)) socket.join('s:' + s.id);

  const count = (onlineCounts.get(uid) || 0) + 1;
  onlineCounts.set(uid, count);
  if (count === 1) io.emit('presence', { userId: uid, online: true });

  socket.on('disconnect', () => {
    const left = (onlineCounts.get(uid) || 1) - 1;
    if (left <= 0) {
      onlineCounts.delete(uid);
      io.emit('presence', { userId: uid, online: false });
    } else {
      onlineCounts.set(uid, left);
    }
  });

  // Small per-socket flood guard for message sends.
  const sendTimes = [];
  function rateLimit() {
    const now = Date.now();
    while (sendTimes.length && now - sendTimes[0] > 5000) sendTimes.shift();
    if (sendTimes.length >= 8) fail('Slow down a little.');
    sendTimes.push(now);
  }

  /** Registers an event whose handler returns a result for the client's ack callback. */
  function handle(event, fn) {
    socket.on(event, (payload, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      try {
        const result = fn(payload || {});
        reply({ ok: true, ...(result || {}) });
      } catch (err) {
        if (!(err instanceof UserError)) console.error(`[${event}]`, err);
        reply({ ok: false, error: err instanceof UserError ? err.message : 'Something went wrong.' });
      }
    });
  }

  handle('bootstrap', () => {
    const servers = userServers(uid);
    const dms = Object.values(db.channels).filter((c) => c.type === 'dm' && c.participants.includes(uid));
    const userIds = new Set([uid]);
    servers.forEach((s) => s.members.forEach((m) => userIds.add(m)));
    dms.forEach((c) => c.participants.forEach((p) => userIds.add(p)));
    return {
      me: publicUser(me),
      servers: servers.map(serverView),
      dms: dms.map(channelView),
      users: [...userIds].filter((id) => db.users[id]).map((id) => publicUser(db.users[id])),
      online: [...onlineCounts.keys()],
    };
  });

  /* ---- servers ---- */

  handle('server:create', ({ name }) => {
    name = String(name || '').trim().slice(0, 48);
    if (!name) fail('Give your server a name.');
    const server = makeServer(name, uid);
    saveSoon();
    io.in('u:' + uid).socketsJoin('s:' + server.id);
    io.to('u:' + uid).emit('server:add', { server: serverView(server), users: [publicUser(me)] });
    return { serverId: server.id };
  });

  handle('server:join', ({ code }) => {
    code = String(code || '').trim().replace(/^.*\//, ''); // accept full invite links too
    const server = Object.values(db.servers).find((s) => s.inviteCode === code);
    if (!server) fail('That invite is invalid or has expired.');
    if (!server.members.includes(uid)) {
      server.members.push(uid);
      saveSoon();
      io.to('s:' + server.id).emit('member:join', { serverId: server.id, user: publicUser(me) });
      io.in('u:' + uid).socketsJoin('s:' + server.id);
      io.to('u:' + uid).emit('server:add', {
        server: serverView(server),
        users: server.members.map((m) => publicUser(db.users[m])),
      });
    }
    return { serverId: server.id };
  });

  function removeMember(server, memberId) {
    server.members = server.members.filter((m) => m !== memberId);
    saveSoon();
    io.in('u:' + memberId).socketsLeave('s:' + server.id);
    io.to('u:' + memberId).emit('server:remove', { serverId: server.id });
    io.to('s:' + server.id).emit('member:leave', { serverId: server.id, userId: memberId });
  }

  function ownedServer(serverId) {
    const server = db.servers[serverId];
    if (!server) fail('Server not found.');
    if (server.ownerId !== uid) fail('Only the server owner can do that.');
    return server;
  }

  handle('server:leave', ({ serverId }) => {
    const server = db.servers[serverId];
    if (!server || !server.members.includes(uid)) fail('You are not in that server.');
    if (server.ownerId === uid) fail('Owners cannot leave. Delete the server instead.');
    removeMember(server, uid);
  });

  handle('server:kick', ({ serverId, userId }) => {
    const server = ownedServer(serverId);
    if (userId === uid) fail('You cannot kick yourself.');
    if (!server.members.includes(userId)) fail('That user is not a member.');
    removeMember(server, userId);
  });

  handle('server:rename', ({ serverId, name }) => {
    const server = ownedServer(serverId);
    name = String(name || '').trim().slice(0, 48);
    if (!name) fail('Give your server a name.');
    server.name = name;
    saveSoon();
    io.to('s:' + server.id).emit('server:update', { server: serverView(server) });
  });

  handle('server:delete', ({ serverId }) => {
    const server = ownedServer(serverId);
    if (server.id === db.meta.lobbyId) fail('The starter server cannot be deleted.');
    for (const chId of server.channels) {
      delete db.channels[chId];
      delete db.messages[chId];
    }
    delete db.servers[server.id];
    saveSoon();
    io.to('s:' + server.id).emit('server:remove', { serverId: server.id });
    io.in('s:' + server.id).socketsLeave('s:' + server.id);
  });

  /* ---- channels ---- */

  handle('channel:create', ({ serverId, name }) => {
    const server = ownedServer(serverId);
    name = normalizeChannelName(name);
    if (server.channels.length >= 50) fail('This server has too many channels.');
    const ch = { id: newId(), serverId: server.id, name, type: 'text', createdAt: Date.now() };
    db.channels[ch.id] = ch;
    server.channels.push(ch.id);
    saveSoon();
    io.to('s:' + server.id).emit('server:update', { server: serverView(server) });
    return { channelId: ch.id };
  });

  // Custom channel icon: a small image (resized in the browser) stored as a data URL.
  const ICON_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
  const MAX_ICON = 60 * 1024;

  handle('channel:icon', ({ channelId, icon }) => {
    const ch = db.channels[channelId];
    if (!ch || ch.type === 'dm') fail('Channel not found.');
    const server = ownedServer(ch.serverId);
    if (icon == null) {
      delete ch.icon;
    } else {
      icon = String(icon);
      if (icon.length > MAX_ICON) fail('That image is too large. Try a smaller one.');
      if (!ICON_RE.test(icon)) fail('That file could not be used as an icon.');
      ch.icon = icon;
    }
    saveSoon();
    io.to('s:' + server.id).emit('server:update', { server: serverView(server) });
  });

  handle('channel:delete', ({ channelId }) => {
    const ch = db.channels[channelId];
    if (!ch || ch.type === 'dm') fail('Channel not found.');
    const server = ownedServer(ch.serverId);
    if (server.channels.length <= 1) fail('A server needs at least one channel.');
    server.channels = server.channels.filter((id) => id !== ch.id);
    delete db.channels[ch.id];
    delete db.messages[ch.id];
    saveSoon();
    io.to('s:' + server.id).emit('server:update', { server: serverView(server) });
  });

  /* ---- direct messages ---- */

  handle('dm:open', ({ userId, username }) => {
    const other = userId ? db.users[userId] : findUserByName(username || '');
    if (!other) fail('No user with that name.');
    if (other.id === uid) fail('You cannot message yourself.');
    let ch = Object.values(db.channels).find(
      (c) => c.type === 'dm' && c.participants.includes(uid) && c.participants.includes(other.id)
    );
    if (!ch) {
      ch = { id: newId(), type: 'dm', participants: [uid, other.id], createdAt: Date.now() };
      db.channels[ch.id] = ch;
      saveSoon();
      const users = [publicUser(me), publicUser(other)];
      io.to(['u:' + uid, 'u:' + other.id]).emit('dm:add', { channel: channelView(ch), users });
    }
    return { channelId: ch.id };
  });

  /* ---- messages ---- */

  handle('channel:history', ({ channelId, before }) => {
    accessibleChannel(uid, channelId);
    const list = db.messages[channelId] || [];
    let end = list.length;
    if (before) {
      const idx = list.findIndex((m) => m.id === before);
      if (idx !== -1) end = idx;
    }
    const start = Math.max(0, end - HISTORY_PAGE);
    return { messages: list.slice(start, end), hasMore: start > 0 };
  });

  handle('message:send', ({ channelId, content }) => {
    const ch = accessibleChannel(uid, channelId);
    content = String(content || '').trim();
    if (!content) fail('Message is empty.');
    if (content.length > MAX_MESSAGE) fail(`Messages can be at most ${MAX_MESSAGE} characters.`);
    rateLimit();
    const msg = { id: newId(), channelId, authorId: uid, content, createdAt: Date.now(), editedAt: null, reactions: {} };
    (db.messages[channelId] ||= []).push(msg);
    saveSoon();
    io.to(roomsFor(ch)).emit('message:new', msg);
    return { message: msg };
  });

  handle('message:edit', ({ channelId, messageId, content }) => {
    const ch = accessibleChannel(uid, channelId);
    const { msg } = findMessage(channelId, messageId);
    if (msg.authorId !== uid) fail('You can only edit your own messages.');
    content = String(content || '').trim();
    if (!content) fail('Message is empty.');
    if (content.length > MAX_MESSAGE) fail(`Messages can be at most ${MAX_MESSAGE} characters.`);
    msg.content = content;
    msg.editedAt = Date.now();
    saveSoon();
    io.to(roomsFor(ch)).emit('message:update', msg);
  });

  handle('message:delete', ({ channelId, messageId }) => {
    const ch = accessibleChannel(uid, channelId);
    const { list, idx, msg } = findMessage(channelId, messageId);
    const isOwner = ch.serverId && db.servers[ch.serverId]?.ownerId === uid;
    if (msg.authorId !== uid && !isOwner) fail('You cannot delete that message.');
    list.splice(idx, 1);
    saveSoon();
    io.to(roomsFor(ch)).emit('message:delete', { channelId, messageId });
  });

  handle('message:react', ({ channelId, messageId, emoji }) => {
    const ch = accessibleChannel(uid, channelId);
    const { msg } = findMessage(channelId, messageId);
    emoji = String(emoji || '');
    if (!emoji || emoji.length > 16) fail('Invalid reaction.');
    const users = msg.reactions[emoji] || [];
    if (users.includes(uid)) {
      const rest = users.filter((u) => u !== uid);
      if (rest.length) msg.reactions[emoji] = rest;
      else delete msg.reactions[emoji];
    } else {
      if (!msg.reactions[emoji] && Object.keys(msg.reactions).length >= 20) fail('Too many different reactions.');
      msg.reactions[emoji] = [...users, uid];
    }
    saveSoon();
    io.to(roomsFor(ch)).emit('message:update', msg);
  });

  socket.on('typing', ({ channelId } = {}) => {
    try {
      const ch = accessibleChannel(uid, channelId);
      socket.to(roomsFor(ch)).emit('typing', { channelId, userId: uid });
    } catch {
      /* ignore typing pings for channels the user cannot see */
    }
  });
});

/* ------------------------------------------------------------------ */

function shutdown() {
  if (saveTimer) saveNow();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

httpServer.listen(PORT, () => {
  console.log(`NewIscord running at http://localhost:${PORT}`);
});
