'use strict';

/* ================================================================== */
/* Tiny DOM helpers                                                    */
/* ================================================================== */

const $ = (sel, root = document) => root.querySelector(sel);

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'style') node.style.cssText = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : String(child));
  }
  return node;
}

/** Like replaceChildren, but flattens arrays and skips null/false (as el() does). */
function fill(node, ...children) {
  node.replaceChildren(...children.flat(Infinity).filter((c) => c != null && c !== false));
}

const icon = (path, size = 18) =>
  el('span', { class: 'ico', html: `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="currentColor" d="${path}"/></svg>` });

const ICONS = {
  chat: 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2zm3 6v2h10v-2H7zm0-3v2h10V7H7zm0 6v2h6v-2H7z',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zm0 19h2v3h-2zM3.5 4.9l1.4-1.4 2.1 2.1-1.4 1.4zm12.9 12.9l1.4-1.4 2.1 2.1-1.4 1.4zM1 11h3v2H1zm19 0h3v2h-3zM4.9 20.5l-1.4-1.4 2.1-2.1 1.4 1.4zM17.8 7.6l-1.4-1.4 2.1-2.1 1.4 1.4z',
  moon: 'M12.3 2a9 9 0 1 0 9.7 11.7A7.5 7.5 0 0 1 12.3 2z',
  logout: 'M16 13v-2H7V8l-5 4 5 4v-3zM20 3h-9a2 2 0 0 0-2 2v4h2V5h9v14h-9v-4H9v4a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z',
  hash: 'M10.9 3l-.7 4H6.1l-.3 2h4.1l-.9 6H5l-.3 2h4l-.7 4h2l.7-4h5.6l-.7 4h2l.7-4h4l.3-2h-4l.9-6h4l.3-2h-4l.7-4h-2l-.7 4h-5.6l.7-4h-2zm1.1 6h5.6l-.9 6h-5.6l.9-6z',
  plus: 'M13 5h-2v6H5v2h6v6h2v-6h6v-2h-6z',
  chevron: 'M7 10l5 5 5-5z',
  close: 'M18.3 5.7L12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3z',
  people: 'M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z',
  smile: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-3.5-9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 17.5c2.3 0 4.3-1.5 5.1-3.5H6.9c.8 2 2.8 3.5 5.1 3.5z',
  edit: 'M3 17.3V21h3.8L17.8 9.9l-3.7-3.7L3 17.3zm17.7-10.2a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7 1.8-1.8z',
  trash: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  at: 'M12 2a10 10 0 1 0 5 18.7l-1-1.7A8 8 0 1 1 20 12v1.5a1.5 1.5 0 0 1-3 0V12a5 5 0 1 0-1.5 3.5A3.5 3.5 0 0 0 22 13.5V12A10 10 0 0 0 12 2zm0 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
  home: 'M4 4h16v11H9l-5 5V4z',
  compass: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm2.2 12.2L7 17l2.8-7.2L17 7l-2.8 7.2zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
  crown: 'M5 16L3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm0 2h14v2H5z',
  copy: 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z',
};

/**
 * App logo: two overlapping chat bubbles. The front bubble has three "typing" dots cut out of it,
 * and a mask keeps a thin gap between the bubbles. `id` must be unique per copy on the page.
 */
function logoSvg(id, size = 28) {
  const front = 'M7 11h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-6l-4 4v-4a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4z';
  const dots = [8, 12, 16].map((x) => `M${x - 1.4} 17.5a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0z`).join('');
  const back = 'M15 4h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4v3.5L21.5 17H15a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z';
  return `<svg class="logo" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ff7a59"/><stop offset="1" stop-color="#f7b538"/>
      </linearGradient>
      <mask id="${id}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
        <rect width="32" height="32" fill="#fff"/>
        <path d="${front}" fill="#000" stroke="#000" stroke-width="3.2" stroke-linejoin="round"/>
      </mask>
    </defs>
    <g mask="url(#${id}-m)"><g class="logo-back"><path d="${back}" fill="url(#${id}-g)" opacity=".55"/></g></g>
    <g class="logo-front"><path d="${front}${dots}" fill="url(#${id}-g)" fill-rule="evenodd"/></g>
  </svg>`;
}

const QUICK_EMOJI = ['👍', '❤️', '😂', '😮', '😢', '🎉', '🔥', '👀', '✅', '🙏', '😎', '🤔', '💯', '🚀', '👏', '😄'];

/* ================================================================== */
/* State                                                               */
/* ================================================================== */

const S = {
  token: localStorage.getItem('token'),
  me: null,
  users: new Map(),
  servers: new Map(), // id -> { ...server, channelIds: [] }
  serverOrder: [],
  channels: new Map(), // id -> channel (server text channels and DMs)
  dmIds: [],
  online: new Set(),
  current: { serverId: '@me', channelId: null },
  msgs: new Map(), // channelId -> { list, hasMore, loaded, loading }
  lastMsg: new Map(), // channelId -> last message id
  lastRead: {},
  mentions: new Map(), // channelId -> count of unread mentions
  typing: new Map(), // channelId -> Map(userId -> expiresAt)
  editingId: null,
  showMembers: localStorage.getItem('showMembers') ? localStorage.getItem('showMembers') === '1' : innerWidth > 1100,
  lastChannel: JSON.parse(localStorage.getItem('lastChannel') || '{}'),
};

let socket = null;
let lastTypingSent = 0;

const userOf = (id) => S.users.get(id) || { id, username: 'Unknown user', color: '#6b6f78' };
const findUserByName = (name) => {
  const lower = name.toLowerCase();
  for (const u of S.users.values()) if (u.username.toLowerCase() === lower) return u;
  return null;
};
const currentChannel = () => S.channels.get(S.current.channelId) || null;
const currentServer = () => S.servers.get(S.current.serverId) || null;
const dmPartner = (ch) => userOf(ch.participants.find((p) => p !== S.me.id) || S.me.id);

function isUnread(channelId) {
  const last = S.lastMsg.get(channelId);
  return !!last && last > (S.lastRead[channelId] || '');
}

/* ================================================================== */
/* Networking                                                          */
/* ================================================================== */

function call(event, data = {}) {
  return new Promise((resolve, reject) => {
    socket.timeout(10000).emit(event, data, (err, res) => {
      if (err) return reject(new Error('The server did not respond. Check your connection.'));
      if (!res.ok) return reject(new Error(res.error));
      resolve(res);
    });
  });
}

async function api(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) },
    body: JSON.stringify(body || {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

function connect() {
  socket = io({ auth: { token: S.token } });

  socket.on('connect', async () => {
    setConnectionBanner(false);
    try {
      applyBootstrap(await call('bootstrap'));
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  socket.on('connect_error', (err) => {
    if (err.message === 'unauthorized') {
      logout();
      return;
    }
    setConnectionBanner(true);
  });
  socket.on('disconnect', () => setConnectionBanner(true));

  socket.on('presence', ({ userId, online }) => {
    online ? S.online.add(userId) : S.online.delete(userId);
    renderMembers();
    if (S.current.serverId === '@me') renderSidebar();
  });

  socket.on('server:add', ({ server, users }) => {
    users.forEach(addUser);
    addServer(server);
    renderRail();
  });

  socket.on('server:update', ({ server }) => {
    addServer(server);
    const stored = S.servers.get(server.id);
    if (S.current.serverId === server.id && !stored.channelIds.includes(S.current.channelId)) {
      navigate(server.id, null, true);
      return;
    }
    renderAll();
  });

  socket.on('server:remove', ({ serverId }) => {
    const server = S.servers.get(serverId);
    if (!server) return;
    server.channelIds.forEach((id) => S.channels.delete(id));
    S.servers.delete(serverId);
    S.serverOrder = S.serverOrder.filter((id) => id !== serverId);
    if (S.current.serverId === serverId) {
      toast(`You are no longer in ${server.name}.`);
      navigate('@me', null, true);
    } else {
      renderRail();
    }
  });

  socket.on('member:join', ({ serverId, user }) => {
    addUser(user);
    const server = S.servers.get(serverId);
    if (server && !server.members.includes(user.id)) server.members.push(user.id);
    renderMembers();
  });

  socket.on('member:leave', ({ serverId, userId }) => {
    const server = S.servers.get(serverId);
    if (server) server.members = server.members.filter((m) => m !== userId);
    renderMembers();
  });

  socket.on('dm:add', ({ channel, users }) => {
    users.forEach(addUser);
    addChannel(channel);
    if (S.current.serverId === '@me') renderSidebar();
  });

  socket.on('message:new', onMessageNew);

  socket.on('message:update', (msg) => {
    const cache = S.msgs.get(msg.channelId);
    if (!cache) return;
    const idx = cache.list.findIndex((m) => m.id === msg.id);
    if (idx !== -1) cache.list[idx] = msg;
    if (msg.channelId === S.current.channelId) renderMessages();
  });

  socket.on('message:delete', ({ channelId, messageId }) => {
    const cache = S.msgs.get(channelId);
    if (cache) cache.list = cache.list.filter((m) => m.id !== messageId);
    if (S.lastMsg.get(channelId) === messageId) S.lastMsg.set(channelId, cache?.list.at(-1)?.id || null);
    if (channelId === S.current.channelId) renderMessages();
  });

  socket.on('typing', ({ channelId, userId }) => {
    if (userId === S.me?.id) return;
    if (!S.typing.has(channelId)) S.typing.set(channelId, new Map());
    S.typing.get(channelId).set(userId, Date.now() + 4000);
    if (channelId === S.current.channelId) renderTyping();
  });
}

function onMessageNew(msg) {
  const cache = S.msgs.get(msg.channelId);
  if (cache && cache.loaded && !cache.list.some((m) => m.id === msg.id)) cache.list.push(msg);
  S.lastMsg.set(msg.channelId, msg.id);
  S.typing.get(msg.channelId)?.delete(msg.authorId);

  const viewing = msg.channelId === S.current.channelId && document.hasFocus();
  if (msg.authorId === S.me.id || viewing) {
    markRead(msg.channelId);
  } else {
    const ch = S.channels.get(msg.channelId);
    if (ch && (ch.type === 'dm' || Markdown.mentions(msg.content, S.me.username))) {
      S.mentions.set(msg.channelId, (S.mentions.get(msg.channelId) || 0) + 1);
    }
  }

  if (msg.channelId === S.current.channelId) {
    renderMessages({ stick: msg.authorId === S.me.id });
    renderTyping();
  }
  const ch = S.channels.get(msg.channelId);
  if (ch?.type === 'dm' && !S.dmIds.includes(ch.id)) S.dmIds.push(ch.id);
  renderRail();
  renderSidebar();
  updateTitle();
}

/* ================================================================== */
/* State updates                                                       */
/* ================================================================== */

function addUser(u) {
  S.users.set(u.id, u);
}

function addChannel(ch) {
  S.channels.set(ch.id, ch);
  const prev = S.lastMsg.get(ch.id);
  if (ch.lastMessageId && (!prev || ch.lastMessageId > prev)) S.lastMsg.set(ch.id, ch.lastMessageId);
  if (ch.type === 'dm' && !S.dmIds.includes(ch.id)) S.dmIds.push(ch.id);
}

function addServer(server) {
  const prev = S.servers.get(server.id);
  if (prev) prev.channelIds.filter((id) => !server.channels.some((c) => c.id === id)).forEach((id) => S.channels.delete(id));
  server.channels.forEach(addChannel);
  const stored = { ...server, channelIds: server.channels.map((c) => c.id) };
  delete stored.channels;
  S.servers.set(server.id, stored);
  if (!S.serverOrder.includes(server.id)) S.serverOrder.push(server.id);
}

function applyBootstrap(data) {
  S.me = data.me;
  S.lastRead = JSON.parse(localStorage.getItem('lastRead:' + S.me.id) || '{}');
  S.users.clear();
  S.servers.clear();
  S.channels.clear();
  S.serverOrder = [];
  S.dmIds = [];
  S.msgs.clear(); // we may have missed events while disconnected
  data.users.forEach(addUser);
  data.servers.forEach(addServer);
  data.dms.forEach(addChannel);
  S.online = new Set(data.online);

  showApp();
  const pendingInvite = sessionStorage.getItem('pendingInvite');
  if (pendingInvite) {
    sessionStorage.removeItem('pendingInvite');
    joinServer(pendingInvite);
  }
  route();
}

function markRead(channelId) {
  const last = S.lastMsg.get(channelId);
  S.mentions.delete(channelId);
  if (!last || S.lastRead[channelId] === last) return;
  S.lastRead[channelId] = last;
  localStorage.setItem('lastRead:' + S.me.id, JSON.stringify(S.lastRead));
}

async function loadHistory(channelId, older = false) {
  let cache = S.msgs.get(channelId);
  if (!cache) S.msgs.set(channelId, (cache = { list: [], hasMore: true, loaded: false, loading: false }));
  if (cache.loading || (older && !cache.hasMore)) return;
  cache.loading = true;
  try {
    const before = older ? cache.list[0]?.id : undefined;
    const res = await call('channel:history', { channelId, before });
    // Live messages may have arrived while waiting; merge by id.
    const known = new Set(res.messages.map((m) => m.id));
    cache.list = older
      ? [...res.messages, ...cache.list]
      : [...res.messages, ...cache.list.filter((m) => !known.has(m.id))];
    cache.hasMore = res.hasMore;
    cache.loaded = true;
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    cache.loading = false;
  }
  if (channelId === S.current.channelId) renderMessages(older ? { keepOffset: true } : { stick: true });
}

/* ================================================================== */
/* Routing:  #/<serverId|@me>/<channelId>   and   #/invite/<code>      */
/* ================================================================== */

function navigate(serverId, channelId, replace = false) {
  const hash = `#/${serverId}/${channelId || ''}`;
  if (replace) history.replaceState(null, '', hash);
  else if (location.hash !== hash) history.pushState(null, '', hash);
  route();
}

function route() {
  if (!S.me) return;
  const [, a, b] = location.hash.split('/');

  if (a === 'invite' && b) {
    history.replaceState(null, '', '#/@me/');
    joinServer(decodeURIComponent(b));
    return;
  }

  // With no location yet, start in the shared starter server (or the first one).
  const fallback = [...S.servers.values()].find((s) => s.isDefault)?.id || S.serverOrder[0] || '@me';
  let serverId = a && (a === '@me' || S.servers.has(a)) ? a : a ? '@me' : fallback;
  let channelId = b || null;

  if (serverId === '@me') {
    if (channelId && S.channels.get(channelId)?.type !== 'dm') channelId = null;
  } else {
    const server = S.servers.get(serverId);
    if (!server.channelIds.includes(channelId)) {
      const remembered = S.lastChannel[serverId];
      channelId = server.channelIds.includes(remembered) ? remembered : server.channelIds[0] || null;
    }
    S.lastChannel[serverId] = channelId;
    localStorage.setItem('lastChannel', JSON.stringify(S.lastChannel));
  }

  const changed = S.current.channelId !== channelId || S.current.serverId !== serverId;
  S.current = { serverId, channelId };
  const canonical = `#/${serverId}/${channelId || ''}`;
  if (location.hash !== canonical) history.replaceState(null, '', canonical);

  if (changed) S.editingId = null;
  document.body.classList.remove('nav-open');
  closePopover();

  if (channelId) {
    markRead(channelId);
    if (!S.msgs.get(channelId)?.loaded) loadHistory(channelId);
  }
  renderAll();
  if (changed && matchMedia('(pointer: fine)').matches) $('#composer-input').focus();
}

window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);

/* ================================================================== */
/* Rendering                                                           */
/* ================================================================== */

function renderAll() {
  renderRail();
  renderSidebar();
  renderHeader();
  renderMessages({ stick: true });
  renderTyping();
  renderMembers();
  renderComposer();
  updateTitle();
}

const SPACE_COLORS = ['#ff7a59', '#2f9e8f', '#7a6ff0', '#e0569b', '#3c8dde', '#d9932b', '#5aa354', '#c2554d'];
function spaceColor(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return SPACE_COLORS[h % SPACE_COLORS.length];
}

const channelGlyph = (unread = false) => el('span', { class: `ch-glyph ${unread ? 'unread' : ''}`, 'aria-hidden': 'true' });

/** The channel's uploaded icon if it has one, otherwise the default square marker. */
function channelIcon(ch, unread = false, size = '') {
  return ch?.icon
    ? el('img', { class: `ch-icon ${size} ${unread ? 'unread' : ''}`, src: ch.icon, alt: '', draggable: 'false' })
    : channelGlyph(unread);
}

/** Center-crops an image file to a small square and returns it as a compact data URL. */
async function imageToIcon(file, size = 96) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new Error('That image could not be read.'); });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    let data = canvas.toDataURL('image/webp', 0.85);
    if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/png'); // browsers without WebP encoding
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function pickChannelIcon(ch) {
  const input = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif,image/avif' });
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    try {
      await call('channel:icon', { channelId: ch.id, icon: await imageToIcon(file) });
      toast(`Updated the icon for ${ch.name}.`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  });
  input.click();
}

function openChannelMenu(e, ch) {
  e.preventDefault();
  const point = { getBoundingClientRect: () => ({ left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY }) };
  openPopover(point, menu([
    { label: ch.icon ? 'Change icon…' : 'Upload icon…', action: () => pickChannelIcon(ch) },
    ch.icon && { label: 'Remove icon', action: () => call('channel:icon', { channelId: ch.id, icon: null }).catch((err) => toast(err.message, 'error')) },
    '-',
    { label: 'Delete channel', danger: true, action: () => confirmDeleteChannel(ch) },
  ]), 'point');
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('theme', theme);
  const btn = $('#theme-toggle');
  fill(btn, icon(theme === 'dark' ? ICONS.sun : ICONS.moon, 20));
  btn.dataset.tip = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function initials(name) {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words.slice(0, 3).map((w) => w[0]).join('') : name.slice(0, 2)).toUpperCase();
}

function avatar(user, size = '', withPresence = false) {
  const presence = withPresence ? (S.online.has(user.id) ? 'is-online' : 'is-offline') : '';
  return el('div', { class: `avatar ${size} ${presence}`, style: `--av:${user.color}`, 'aria-hidden': 'true' },
    user.username[0]?.toUpperCase() || '?');
}

function badge(n) {
  return n > 0 ? el('span', { class: 'badge' }, n > 99 ? '99+' : n) : null;
}

function renderRail() {
  const rail = $('#server-rail');
  const dmMentions = S.dmIds.reduce((sum, id) => sum + (S.mentions.get(id) || 0), 0);
  const dmUnread = S.dmIds.some(isUnread);

  const tab = ({ active, unread, label, onclick, mark, mentions, cls = '' }) =>
    el('button', { class: `space ${cls} ${active ? 'active' : ''} ${unread ? 'unread' : ''}`, onclick, title: label },
      mark, el('span', { class: 'space-name' }, label), badge(mentions), unread && !mentions && el('span', { class: 'space-dot' }));

  fill(rail,
    tab({
      label: 'Messages',
      cls: 'messages-tab',
      active: S.current.serverId === '@me',
      unread: dmUnread,
      mentions: dmMentions,
      mark: el('span', { class: 'space-mark icon-mark' }, icon(ICONS.chat, 16)),
      onclick: () => navigate('@me', S.lastChannel['@me'] && S.channels.has(S.lastChannel['@me']) ? S.lastChannel['@me'] : null),
    }),
    el('span', { class: 'space-sep' }),
    S.serverOrder.map((id) => {
      const s = S.servers.get(id);
      return tab({
        label: s.name,
        active: S.current.serverId === id,
        unread: s.channelIds.some(isUnread),
        mentions: s.channelIds.reduce((sum, c) => sum + (S.mentions.get(c) || 0), 0),
        mark: el('span', { class: 'space-mark', style: `--mark:${spaceColor(id)}` }, initials(s.name)),
        onclick: () => navigate(id, null),
      });
    }),
    el('button', { class: 'space add', onclick: () => openAddServerModal(), 'aria-label': 'Create a server', 'data-tip': 'Create a server' }, icon(ICONS.plus, 18)),
    el('button', { class: 'space add', onclick: () => openAddServerModal('join'), 'aria-label': 'Join with invite', 'data-tip': 'Join with an invite' }, icon(ICONS.compass, 18))
  );
  rail.querySelector('.space.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function renderSidebar() {
  const header = $('#sidebar-header');
  const body = $('#sidebar-body');

  if (S.current.serverId === '@me') {
    fill(header,
      el('div', { class: 'sidebar-title' }, el('span', { class: 'truncate' }, 'Messages')),
      el('button', { class: 'icon-btn', 'data-tip': 'New conversation', 'aria-label': 'New conversation', onclick: openNewDmModal }, icon(ICONS.plus, 18)));

    const dms = S.dmIds
      .map((id) => S.channels.get(id))
      .filter(Boolean)
      .sort((x, y) => (S.lastMsg.get(y.id) || y.id).localeCompare(S.lastMsg.get(x.id) || x.id));

    fill(body,
      el('button', { class: 'search-btn', onclick: openNewDmModal }, icon(ICONS.at, 16), 'Find someone to talk to'),
      el('div', { class: 'section-label' }, 'Conversations'),
      dms.length
        ? dms.map((ch) => {
            const u = dmPartner(ch);
            return el('a',
              { class: `channel dm ${ch.id === S.current.channelId ? 'active' : ''} ${isUnread(ch.id) ? 'unread' : ''}`, href: `#/@me/${ch.id}` },
              avatar(u, 'sm', true),
              el('span', { class: 'channel-name' }, u.username),
              badge(S.mentions.get(ch.id) || 0));
          })
        : el('p', { class: 'empty-hint' }, 'No conversations yet. Click anyone in a server, or search above.'));
    S.lastChannel['@me'] = S.current.channelId;
    return;
  }

  const server = currentServer();
  if (!server) return;
  const owner = server.ownerId === S.me.id;
  fill(header,
    el('button', { class: 'server-menu-btn', onclick: (e) => openServerMenu(e.currentTarget) },
      el('span', { class: 'space-mark lg', style: `--mark:${spaceColor(server.id)}` }, initials(server.name)),
      el('span', { class: 'server-menu-text' },
        el('span', { class: 'truncate server-name' }, server.name),
        el('span', { class: 'small muted' }, `${server.members.length} member${server.members.length === 1 ? '' : 's'}`)),
      icon(ICONS.chevron, 18)));

  fill(body,
    el('div', { class: 'section-label' }, el('span', {}, 'Channels'),
      owner && el('button', { class: 'icon-btn tiny', 'data-tip': 'New channel', 'aria-label': 'New channel', onclick: openCreateChannelModal }, icon(ICONS.plus, 16))),
    server.channelIds.map((id) => {
      const ch = S.channels.get(id);
      const unread = isUnread(id);
      return el('a',
        {
          class: `channel ${id === S.current.channelId ? 'active' : ''} ${unread ? 'unread' : ''}`,
          href: `#/${server.id}/${id}`,
          title: owner ? 'Right-click to change the icon' : null,
          oncontextmenu: owner ? (e) => openChannelMenu(e, ch) : null,
        },
        channelIcon(ch, unread),
        el('span', { class: 'channel-name' }, ch.name),
        badge(S.mentions.get(id) || 0),
        owner && el('button', {
          class: 'icon-btn tiny channel-delete', 'aria-label': `Delete ${ch.name}`, 'data-tip': 'Delete channel',
          onclick: (e) => { e.preventDefault(); e.stopPropagation(); confirmDeleteChannel(ch); },
        }, icon(ICONS.trash, 14)));
    }));
}

function renderHeader() {
  const ch = currentChannel();
  const header = $('#chat-header');
  const menuBtn = el('button', { class: 'icon-btn nav-toggle', 'aria-label': 'Open navigation', onclick: () => document.body.classList.toggle('nav-open') }, icon(ICONS.menu, 22));

  if (!ch) {
    fill(header, menuBtn, el('span', { class: 'chat-title' }, S.current.serverId === '@me' ? 'Messages' : ''));
    return;
  }
  if (ch.type === 'dm') {
    const u = dmPartner(ch);
    const on = S.online.has(u.id);
    fill(header, menuBtn, avatar(u, 'sm', true),
      el('div', { class: 'chat-heading' }, el('span', { class: 'chat-title' }, u.username),
        el('span', { class: `status-text ${on ? 'on' : ''}` }, on ? 'Online' : 'Offline')));
    return;
  }
  const server = currentServer();
  fill(header,
    menuBtn,
    ch.icon && channelIcon(ch, false, 'md'),
    el('div', { class: 'chat-heading' }, el('span', { class: 'chat-title' }, ch.name),
      el('span', { class: 'status-text' }, server ? `in ${server.name}` : '')),
    el('div', { class: 'spacer' }),
    el('button', {
      class: `icon-btn ${S.showMembers ? 'on' : ''}`, 'data-tip': S.showMembers ? 'Hide people' : 'Show people', 'aria-label': 'Toggle people list',
      onclick: () => {
        S.showMembers = !S.showMembers;
        localStorage.setItem('showMembers', S.showMembers ? '1' : '0');
        renderHeader();
        renderMembers();
      },
    }, icon(ICONS.people, 22)));
}

function renderComposer() {
  const ch = currentChannel();
  const input = $('#composer-input');
  $('.composer-wrap').classList.toggle('hidden', !ch);
  if (!ch) return;
  input.placeholder = ch.type === 'dm' ? `Write to ${dmPartner(ch).username}…` : `Write in ${ch.name}…`;
}

/* ---------------- messages ---------------- */

const fmtTime = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function fmtStamp(t) {
  const d = new Date(t);
  const today = new Date();
  const yesterday = new Date(Date.now() - 864e5);
  if (d.toDateString() === today.toDateString()) return `Today at ${fmtTime(t)}`;
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday at ${fmtTime(t)}`;
  return `${d.toLocaleDateString()} ${fmtTime(t)}`;
}

function renderMessages({ stick = false, keepOffset = false } = {}) {
  const box = $('#messages');
  const ch = currentChannel();
  if (!ch) {
    fill(box, emptyState());
    return;
  }
  const cache = S.msgs.get(ch.id);
  if (!cache || !cache.loaded) {
    fill(box, el('div', { class: 'loading' }, el('div', { class: 'spinner' })));
    return;
  }

  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  const fromBottom = box.scrollHeight - box.scrollTop;

  const frag = document.createDocumentFragment();
  if (cache.hasMore) frag.append(el('div', { class: 'loading small' }, el('div', { class: 'spinner' })));
  else frag.append(channelIntro(ch));

  const server = currentServer();
  let prev = null;
  for (const msg of cache.list) {
    const day = new Date(msg.createdAt).toDateString();
    const newDay = !prev || new Date(prev.createdAt).toDateString() !== day;
    if (newDay) frag.append(el('div', { class: 'day-divider' }, el('span', {}, new Date(msg.createdAt).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' }))));
    const grouped = !newDay && prev.authorId === msg.authorId && msg.createdAt - prev.createdAt < 7 * 60 * 1000;
    frag.append(messageEl(msg, grouped, server));
    prev = msg;
  }
  fill(box, frag);

  if (keepOffset) box.scrollTop = box.scrollHeight - fromBottom;
  else if (stick || nearBottom) box.scrollTop = box.scrollHeight;

  if (S.editingId) {
    const ta = box.querySelector('.edit-box textarea');
    if (ta && document.activeElement !== ta) {
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }
  }
}

function emptyState() {
  return el('div', { class: 'empty-state' },
    el('div', { class: 'empty-art', html: logoSvg('empty', 64) }),
    el('h2', {}, 'Nothing open yet'),
    el('p', { class: 'muted' }, 'Pick a conversation on the left, or start a new one.'),
    el('button', { class: 'btn primary', onclick: openNewDmModal }, 'Start a conversation'));
}

function channelIntro(ch) {
  if (ch.type === 'dm') {
    const u = dmPartner(ch);
    return el('div', { class: 'intro' }, avatar(u, 'xl'), el('h1', {}, u.username),
      el('p', { class: 'muted' }, 'This is the start of your conversation with ', el('strong', {}, u.username), '. Say hi!'));
  }
  return el('div', { class: 'intro' }, ch.icon ? channelIcon(ch, false, 'xl') : el('div', { class: 'intro-mark' }, channelGlyph(true)),
    el('h1', {}, ch.name), el('p', { class: 'muted' }, `This is the very beginning of ${ch.name}. Everything said here is shared with the whole server.`));
}

function messageEl(msg, grouped, server) {
  const author = userOf(msg.authorId);
  const mine = msg.authorId === S.me.id;
  const canDelete = mine || server?.ownerId === S.me.id;
  const mentioned = !mine && Markdown.mentions(msg.content, S.me.username);
  const editing = S.editingId === msg.id;

  const bubble = editing
    ? editBox(msg)
    : el('div', { class: 'bubble', title: fmtStamp(msg.createdAt) },
        el('span', { html: Markdown.render(msg.content, { findUser: findUserByName, meId: S.me.id }) }),
        msg.editedAt && el('span', { class: 'edited', title: `Edited ${fmtStamp(msg.editedAt)}` }, ' · edited'));

  const images = editing ? [] : Markdown.imageUrls(msg.content).map((url) =>
    el('a', { class: 'msg-image', href: url, target: '_blank', rel: 'noopener noreferrer' },
      el('img', { src: url, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onload: keepBottom, onerror: (e) => e.target.parentElement.remove() })));

  const reactions = Object.entries(msg.reactions || {});
  const reactionRow = reactions.length > 0 && el('div', { class: 'reactions' },
    reactions.map(([emoji, users]) =>
      el('button', {
        class: `reaction ${users.includes(S.me.id) ? 'mine' : ''}`,
        title: users.map((u) => userOf(u).username).join(', '),
        onclick: () => react(msg, emoji),
      }, el('span', {}, emoji), el('span', { class: 'count' }, users.length))));

  const actions = !editing && el('div', { class: 'msg-actions' },
    el('button', { class: 'icon-btn', 'data-tip': 'React', 'aria-label': 'Add reaction', onclick: (e) => openEmojiPicker(e.currentTarget, msg) }, icon(ICONS.smile, 16)),
    mine && el('button', { class: 'icon-btn', 'data-tip': 'Edit', 'aria-label': 'Edit message', onclick: () => startEdit(msg.id) }, icon(ICONS.edit, 16)),
    canDelete && el('button', { class: 'icon-btn danger', 'data-tip': 'Delete (shift-click skips confirm)', 'aria-label': 'Delete message', onclick: (e) => deleteMessage(msg, e.shiftKey) }, icon(ICONS.trash, 16)));

  const meta = !grouped && el('div', { class: 'msg-meta' },
    !mine && el('button', { class: 'msg-author', onclick: (e) => openUserCard(e.currentTarget, author) }, author.username),
    !mine && server?.ownerId === author.id && el('span', { class: 'owner-crown', title: 'Server owner' }, icon(ICONS.crown, 13)),
    el('time', { title: new Date(msg.createdAt).toLocaleString() }, fmtStamp(msg.createdAt)));

  const side = mine
    ? null
    : grouped
      ? el('div', { class: 'msg-avatar-space' })
      : el('button', { class: 'msg-avatar', 'aria-label': author.username, onclick: (e) => openUserCard(e.currentTarget, author) }, avatar(author));

  return el('div', { class: `msg ${mine ? 'mine' : 'theirs'} ${grouped ? 'grouped' : ''} ${mentioned ? 'mentioned' : ''}`, dataset: { id: msg.id } },
    side,
    el('div', { class: 'msg-stack' },
      meta,
      el('div', { class: 'bubble-row' }, bubble, actions, grouped && !editing && el('time', { class: 'side-time' }, fmtTime(msg.createdAt))),
      images.length > 0 && el('div', { class: 'msg-images' }, images),
      reactionRow));
}

function keepBottom() {
  const box = $('#messages');
  if (box.scrollHeight - box.scrollTop - box.clientHeight < 400) box.scrollTop = box.scrollHeight;
}

function editBox(msg) {
  const ta = el('textarea', { rows: 1, maxlength: 2000 });
  ta.value = msg.content;
  const save = async () => {
    const content = ta.value.trim();
    if (!content) return deleteMessage(msg);
    S.editingId = null;
    if (content !== msg.content) {
      try { await call('message:edit', { channelId: msg.channelId, messageId: msg.id, content }); }
      catch (err) { toast(err.message, 'error'); }
    }
    renderMessages();
    $('#composer-input').focus();
  };
  const cancel = () => { S.editingId = null; renderMessages(); $('#composer-input').focus(); };
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); }
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
  });
  ta.addEventListener('input', () => autoGrow(ta));
  requestAnimationFrame(() => autoGrow(ta));
  return el('div', { class: 'edit-box' }, ta,
    el('div', { class: 'small muted' }, 'escape to ', el('a', { href: '#', onclick: (e) => { e.preventDefault(); cancel(); } }, 'cancel'),
      ' • enter to ', el('a', { href: '#', onclick: (e) => { e.preventDefault(); save(); } }, 'save')));
}

function startEdit(id) {
  S.editingId = id;
  renderMessages();
}

async function react(msg, emoji) {
  try { await call('message:react', { channelId: msg.channelId, messageId: msg.id, emoji }); }
  catch (err) { toast(err.message, 'error'); }
}

async function deleteMessage(msg, skipConfirm = false) {
  const doDelete = async () => {
    try { await call('message:delete', { channelId: msg.channelId, messageId: msg.id }); }
    catch (err) { toast(err.message, 'error'); }
  };
  if (skipConfirm) return doDelete();
  confirmModal({
    title: 'Delete message',
    text: 'Are you sure you want to delete this message?',
    preview: msg.content,
    confirmLabel: 'Delete',
    onConfirm: doDelete,
  });
}

/* ---------------- typing ---------------- */

let typingTimer = null;
function renderTyping() {
  const box = $('#typing');
  const map = S.typing.get(S.current.channelId);
  const now = Date.now();
  const names = [];
  if (map) for (const [uid, exp] of map) exp > now ? names.push(userOf(uid).username) : map.delete(uid);

  clearTimeout(typingTimer);
  if (!names.length) {
    fill(box);
    return;
  }
  const text = names.length === 1 ? [el('strong', {}, names[0]), ' is typing…']
    : names.length <= 3 ? [el('strong', {}, names.slice(0, -1).join(', ')), ' and ', el('strong', {}, names.at(-1)), ' are typing…']
    : ['Several people are typing…'];
  fill(box, el('span', { class: 'dots' }, el('i'), el('i'), el('i')), ...text);
  typingTimer = setTimeout(renderTyping, 1000);
}

/* ---------------- members ---------------- */

function renderMembers() {
  const panel = $('#members');
  const server = currentServer();
  const visible = !!server && S.showMembers;
  panel.classList.toggle('hidden', !visible);
  if (!visible) return;

  const members = server.members.map(userOf).sort((a, b) => a.username.localeCompare(b.username));
  const online = members.filter((u) => S.online.has(u.id));
  const offline = members.filter((u) => !S.online.has(u.id));

  const row = (u) => el('button', { class: `member ${S.online.has(u.id) ? '' : 'offline'}`, onclick: (e) => openUserCard(e.currentTarget, u, 'left') },
    avatar(u, 'sm', true),
    el('span', { class: 'truncate' }, u.username),
    server.ownerId === u.id && el('span', { class: 'owner-crown', title: 'Server owner' }, icon(ICONS.crown, 13)));

  fill(panel,
    el('div', { class: 'members-title' }, 'People'),
    el('div', { class: 'section-label' }, `Here now · ${online.length}`), online.map(row),
    offline.length > 0 && el('div', { class: 'section-label' }, `Away · ${offline.length}`), offline.map(row));
}

/* ---------------- misc ---------------- */

function updateTitle() {
  let total = 0;
  for (const n of S.mentions.values()) total += n;
  const ch = currentChannel();
  const where = !ch ? '' : ch.type === 'dm' ? `${dmPartner(ch).username} · ` : `${ch.name} · ${currentServer()?.name} · `;
  document.title = `${total ? `(${total}) ` : ''}${where}NewIscord`;
}

function setConnectionBanner(show) {
  let banner = $('#conn-banner');
  if (!show) return banner?.remove();
  if (!banner && S.me) document.body.append(el('div', { id: 'conn-banner', class: 'conn-banner' }, 'Connection lost — reconnecting…'));
}

function toast(text, kind = 'info') {
  const t = el('div', { class: `toast ${kind}` }, text);
  $('#toasts').append(t);
  setTimeout(() => t.classList.add('out'), 3500);
  setTimeout(() => t.remove(), 4000);
}

function autoGrow(ta) {
  ta.style.height = 'auto';
  ta.style.height = Math.min(ta.scrollHeight, 300) + 'px';
}

/* ================================================================== */
/* Popovers & modals                                                   */
/* ================================================================== */

function openPopover(anchor, content, placement = 'below') {
  const pop = $('#popover');
  fill(pop, content);
  pop.classList.remove('hidden');
  const r = anchor.getBoundingClientRect();
  const pr = pop.getBoundingClientRect();
  let x, y;
  if (placement === 'left') { x = r.left - pr.width - 8; y = r.top; }
  else if (placement === 'right') { x = r.right + 8; y = r.top; }
  else if (placement === 'point') { x = r.left; y = r.top; }
  else if (placement === 'below-end') { x = r.right - pr.width; y = r.bottom + 6; }
  else if (placement === 'above') { x = r.right - pr.width; y = r.top - pr.height - 6; }
  else { x = r.left; y = r.bottom + 6; }
  x = Math.max(8, Math.min(x, innerWidth - pr.width - 8));
  y = Math.max(8, Math.min(y, innerHeight - pr.height - 8));
  pop.style.left = x + 'px';
  pop.style.top = y + 'px';
}

function closePopover() {
  $('#popover').classList.add('hidden');
}

document.addEventListener('mousedown', (e) => {
  const pop = $('#popover');
  if (!pop.classList.contains('hidden') && !pop.contains(e.target)) closePopover();
});

function menu(items) {
  return el('div', { class: 'menu' }, items.filter(Boolean).map((it) =>
    it === '-' ? el('div', { class: 'menu-sep' })
      : el('button', { class: `menu-item ${it.danger ? 'danger' : ''}`, onclick: () => { closePopover(); it.action(); } }, it.label)));
}

function openServerMenu(anchor) {
  const server = currentServer();
  const owner = server.ownerId === S.me.id;
  openPopover(anchor, menu([
    { label: 'Invite people', action: () => openInviteModal(server) },
    owner && { label: 'New channel', action: openCreateChannelModal },
    owner && { label: 'Rename server', action: () => openRenameServerModal(server) },
    '-',
    owner
      ? !server.isDefault && { label: 'Delete server', danger: true, action: () => confirmDeleteServer(server) }
      : { label: 'Leave server', danger: true, action: () => confirmLeaveServer(server) },
  ]));
}

function openEmojiPicker(anchor, msg) {
  openPopover(anchor, el('div', { class: 'emoji-grid' },
    QUICK_EMOJI.map((e) => el('button', { class: 'emoji', onclick: () => { closePopover(); react(msg, e); } }, e))), 'above');
}

function openUserCard(anchor, user, placement = 'right') {
  const server = currentServer();
  const isMe = user.id === S.me.id;
  const canKick = server && server.ownerId === S.me.id && !isMe && server.members.includes(user.id);
  const input = !isMe && el('input', { class: 'input', placeholder: `Message @${user.username}`, maxlength: 2000 });
  if (input) input.addEventListener('keydown', async (e) => {
    if (e.key !== 'Enter' || !input.value.trim()) return;
    const content = input.value.trim();
    closePopover();
    try {
      const { channelId } = await call('dm:open', { userId: user.id });
      await call('message:send', { channelId, content });
      navigate('@me', channelId);
    } catch (err) { toast(err.message, 'error'); }
  });

  openPopover(anchor, el('div', { class: 'user-card' },
    el('div', { class: 'user-card-banner', style: `background:${user.color}` }),
    el('div', { class: 'user-card-avatar' }, avatar(user, 'lg', true)),
    el('div', { class: 'user-card-body' },
      el('h3', {}, user.username, isMe && el('span', { class: 'muted small' }, ' (you)')),
      el('div', { class: 'muted small' }, `Member since ${new Date(user.createdAt).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })}`),
      input,
      canKick && el('button', { class: 'btn danger small-btn', onclick: () => { closePopover(); confirmKick(server, user); } }, `Kick ${user.username}`))
  ), placement);
  input?.focus();
}

function showModal({ title, subtitle, body = [], actions = [], onSubmit }) {
  const backdrop = $('#modal-backdrop');
  const form = el('form', { class: 'modal-form', onsubmit: async (e) => {
    e.preventDefault();
    const submit = form.querySelector('[type=submit]');
    if (submit) submit.disabled = true;
    try {
      await onSubmit?.();
      closeModal();
    } catch (err) {
      form.querySelector('.error').textContent = err.message;
    } finally {
      if (submit) submit.disabled = false;
    }
  } },
    el('div', { class: 'modal-head' }, el('h2', {}, title), subtitle && el('p', { class: 'muted' }, subtitle),
      el('button', { type: 'button', class: 'icon-btn modal-close', 'aria-label': 'Close', onclick: closeModal }, icon(ICONS.close, 20))),
    el('div', { class: 'modal-body' }, body, el('div', { class: 'error' })),
    actions.length > 0 && el('div', { class: 'modal-foot' }, actions));
  fill($('#modal'), form);
  backdrop.classList.remove('hidden');
  setTimeout(() => form.querySelector('input, textarea, [type=submit]')?.focus(), 30);
}

function closeModal() {
  $('#modal-backdrop').classList.add('hidden');
}

$('#modal-backdrop').addEventListener('mousedown', (e) => { if (e.target.id === 'modal-backdrop') closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#popover').classList.contains('hidden')) closePopover();
  else if (!$('#modal-backdrop').classList.contains('hidden')) closeModal();
});

const cancelBtn = () => el('button', { type: 'button', class: 'btn link', onclick: closeModal }, 'Cancel');

function confirmModal({ title, text, preview, confirmLabel, onConfirm }) {
  showModal({
    title,
    body: [el('p', {}, text), preview && el('div', { class: 'confirm-preview' }, preview)],
    actions: [cancelBtn(), el('button', { type: 'submit', class: 'btn danger' }, confirmLabel)],
    onSubmit: onConfirm,
  });
}

function openAddServerModal(mode = 'create') {
  const isJoin = mode === 'join';
  const input = el('input', { class: 'input', required: true, maxlength: 48, placeholder: isJoin ? 'e.g. hTkx8Q2a or an invite link' : `${S.me.username}'s server` });
  if (!isJoin) input.value = `${S.me.username}'s server`;
  showModal({
    title: isJoin ? 'Join a server' : 'Create a server',
    subtitle: isJoin ? 'Enter an invite code or link from a friend.' : 'A place for you and your friends. You can rename it later.',
    body: [
      el('label', { class: 'field' }, isJoin ? 'Invite code or link' : 'Server name', input),
      el('p', { class: 'small muted' }, isJoin ? 'Want your own? ' : 'Have an invite already? ',
        el('a', { href: '#', onclick: (e) => { e.preventDefault(); openAddServerModal(isJoin ? 'create' : 'join'); } }, isJoin ? 'Create a server' : 'Join a server')),
    ],
    actions: [cancelBtn(), el('button', { type: 'submit', class: 'btn primary' }, isJoin ? 'Join server' : 'Create')],
    onSubmit: async () => {
      const value = input.value.trim();
      const res = isJoin ? await call('server:join', { code: value }) : await call('server:create', { name: value });
      navigate(res.serverId, null);
    },
  });
}

async function joinServer(code) {
  try {
    const { serverId } = await call('server:join', { code });
    navigate(serverId, null);
    toast(`Joined ${S.servers.get(serverId)?.name || 'server'}.`, 'success');
  } catch (err) {
    toast(err.message, 'error');
    route();
  }
}

function openInviteModal(server) {
  const link = `${location.origin}${location.pathname}#/invite/${server.inviteCode}`;
  const input = el('input', { class: 'input', readonly: true, value: link });
  const copy = el('button', { type: 'button', class: 'btn primary', onclick: async () => {
    try { await navigator.clipboard.writeText(link); } catch { input.select(); document.execCommand('copy'); }
    copy.textContent = 'Copied';
    copy.classList.add('success');
  } }, 'Copy');
  showModal({
    title: `Invite friends to ${server.name}`,
    body: [
      el('label', { class: 'field' }, 'Send a server invite link to a friend', el('div', { class: 'input-row' }, input, copy)),
      el('p', { class: 'small muted' }, 'Invite code: ', el('code', { class: 'md-code' }, server.inviteCode)),
    ],
  });
  setTimeout(() => input.select(), 40);
}

function openCreateChannelModal() {
  const server = currentServer();
  const input = el('input', { class: 'input', required: true, maxlength: 32, placeholder: 'new-channel' });
  input.addEventListener('input', () => { input.value = input.value.toLowerCase().replace(/\s/g, '-'); });
  showModal({
    title: 'New channel',
    subtitle: `in ${server.name}`,
    body: [el('label', { class: 'field' }, 'Channel name', el('div', { class: 'input-icon' }, channelGlyph(true), input))],
    actions: [cancelBtn(), el('button', { type: 'submit', class: 'btn primary' }, 'Create channel')],
    onSubmit: async () => {
      const { channelId } = await call('channel:create', { serverId: server.id, name: input.value });
      navigate(server.id, channelId);
    },
  });
}

function openRenameServerModal(server) {
  const input = el('input', { class: 'input', required: true, maxlength: 48, value: server.name });
  showModal({
    title: 'Rename server',
    body: [el('label', { class: 'field' }, 'Server name', input)],
    actions: [cancelBtn(), el('button', { type: 'submit', class: 'btn primary' }, 'Save')],
    onSubmit: () => call('server:rename', { serverId: server.id, name: input.value }),
  });
}

function openNewDmModal() {
  const input = el('input', { class: 'input', required: true, maxlength: 32, placeholder: 'username', list: 'dm-suggestions' });
  const suggestions = el('datalist', { id: 'dm-suggestions' },
    [...S.users.values()].filter((u) => u.id !== S.me.id).map((u) => el('option', { value: u.username })));
  showModal({
    title: 'Start a conversation',
    subtitle: 'Type the username of the person you want to message.',
    body: [el('label', { class: 'field' }, 'Username', input), suggestions],
    actions: [cancelBtn(), el('button', { type: 'submit', class: 'btn primary' }, 'Open conversation')],
    onSubmit: async () => {
      const { channelId } = await call('dm:open', { username: input.value.trim().replace(/^@/, '') });
      navigate('@me', channelId);
    },
  });
}

function confirmDeleteChannel(ch) {
  confirmModal({
    title: 'Delete channel',
    text: `Delete ${ch.name}? All of its messages will be gone for good.`,
    confirmLabel: 'Delete channel',
    onConfirm: () => call('channel:delete', { channelId: ch.id }),
  });
}

function confirmDeleteServer(server) {
  confirmModal({
    title: `Delete ${server.name}`,
    text: 'This deletes the server, every channel and every message in it. It cannot be undone.',
    confirmLabel: 'Delete server',
    onConfirm: () => call('server:delete', { serverId: server.id }),
  });
}

function confirmLeaveServer(server) {
  confirmModal({
    title: `Leave ${server.name}`,
    text: "You won't be able to rejoin unless you are invited again.",
    confirmLabel: 'Leave server',
    onConfirm: () => call('server:leave', { serverId: server.id }),
  });
}

function confirmKick(server, user) {
  confirmModal({
    title: `Kick ${user.username}`,
    text: `Remove ${user.username} from ${server.name}? They can rejoin with an invite.`,
    confirmLabel: 'Kick',
    onConfirm: () => call('server:kick', { serverId: server.id, userId: user.id }),
  });
}

/* ================================================================== */
/* Composer                                                            */
/* ================================================================== */

const composerInput = $('#composer-input');

composerInput.addEventListener('input', () => {
  autoGrow(composerInput);
  const ch = currentChannel();
  if (ch && composerInput.value.trim() && Date.now() - lastTypingSent > 2500) {
    lastTypingSent = Date.now();
    socket.emit('typing', { channelId: ch.id });
  }
});

composerInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    sendMessage();
  } else if (e.key === 'ArrowUp' && !composerInput.value) {
    const mine = S.msgs.get(S.current.channelId)?.list.filter((m) => m.authorId === S.me.id).at(-1);
    if (mine) { e.preventDefault(); startEdit(mine.id); }
  }
});

$('#composer').addEventListener('submit', (e) => { e.preventDefault(); sendMessage(); });

async function sendMessage() {
  const ch = currentChannel();
  const content = composerInput.value.trim();
  if (!ch || !content) return;
  composerInput.value = '';
  autoGrow(composerInput);
  lastTypingSent = 0;
  try {
    await call('message:send', { channelId: ch.id, content });
  } catch (err) {
    if (!composerInput.value) { composerInput.value = content; autoGrow(composerInput); }
    toast(err.message, 'error');
  }
}

$('#messages').addEventListener('scroll', (e) => {
  const ch = currentChannel();
  if (ch && e.target.scrollTop < 300) {
    const cache = S.msgs.get(ch.id);
    if (cache?.loaded && cache.hasMore && !cache.loading) loadHistory(ch.id, true);
  }
});

// Reveal spoilers on click.
$('#messages').addEventListener('click', (e) => {
  const spoiler = e.target.closest('.md-spoiler');
  if (spoiler) spoiler.classList.add('revealed');
  const mention = e.target.closest('.md-mention');
  if (mention) openUserCard(mention, userOf(mention.dataset.userId));
});

window.addEventListener('focus', () => {
  if (!S.me || !S.current.channelId) return;
  markRead(S.current.channelId);
  renderRail();
  renderSidebar();
  updateTitle();
});

/* ================================================================== */
/* Auth                                                                */
/* ================================================================== */

let authMode = 'login';

function setAuthMode(mode) {
  authMode = mode;
  const reg = mode === 'register';
  $('#auth-title').textContent = reg ? 'Create an account' : 'Welcome back!';
  $('#auth-sub').textContent = reg ? 'Pick a username and password to get started.' : 'Good to see you again.';
  $('#auth-submit').textContent = reg ? 'Continue' : 'Log in';
  $('#auth-switch-text').textContent = reg ? 'Already have an account?' : 'Need an account?';
  $('#auth-switch').textContent = reg ? 'Log in' : 'Register';
  $('#auth-password').autocomplete = reg ? 'new-password' : 'current-password';
  $('#auth-error').textContent = '';
}

$('#auth-switch').addEventListener('click', (e) => {
  e.preventDefault();
  setAuthMode(authMode === 'login' ? 'register' : 'login');
});

$('#auth-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#auth-submit');
  btn.disabled = true;
  $('#auth-error').textContent = '';
  try {
    const { token } = await api(authMode === 'register' ? '/api/register' : '/api/login', {
      username: $('#auth-username').value.trim(),
      password: $('#auth-password').value,
    });
    S.token = token;
    localStorage.setItem('token', token);
    $('#auth-password').value = '';
    connect();
  } catch (err) {
    $('#auth-error').textContent = err.message;
  } finally {
    btn.disabled = false;
  }
});

function showAuth() {
  $('#app').classList.add('hidden');
  $('#auth').classList.remove('hidden');
  setTimeout(() => $('#auth-username').focus(), 0);
}

function showApp() {
  $('#auth').classList.add('hidden');
  $('#app').classList.remove('hidden');
  $('#me-name').textContent = S.me.username;
  $('#me-avatar').replaceWith(Object.assign(avatar(S.me, 'sm'), { id: 'me-avatar' }));
}

async function logout() {
  if (S.token) api('/api/logout').catch(() => {});
  localStorage.removeItem('token');
  S.token = null;
  S.me = null;
  socket?.disconnect();
  socket = null;
  setConnectionBanner(false);
  showAuth();
}

$('#me-btn').addEventListener('click', (e) => {
  openPopover(e.currentTarget, el('div', { class: 'menu' },
    el('div', { class: 'menu-head' }, avatar(S.me, 'sm'), el('div', {}, el('strong', {}, S.me.username), el('div', { class: 'small muted' }, 'Signed in'))),
    el('div', { class: 'menu-sep' }),
    el('button', { class: 'menu-item danger', onclick: () => { closePopover(); logout(); } }, icon(ICONS.logout, 16), 'Log out')), 'below-end');
});

$('#theme-toggle').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
applyTheme(document.documentElement.dataset.theme || 'light');
$('#brand-logo').innerHTML = logoSvg('brand', 26);

/* ================================================================== */
/* Boot                                                                */
/* ================================================================== */

$('.auth-logo').innerHTML = `<div class="logo-tile">${logoSvg('auth', 42)}</div>`;

{
  const m = location.hash.match(/^#\/invite\/([^/]+)/);
  if (m) {
    sessionStorage.setItem('pendingInvite', decodeURIComponent(m[1]));
    history.replaceState(null, '', '#/@me/');
  }
}

if (window.OPENED_FROM_FILE) {
  // index.html's guard is redirecting to the server or showing how to start it.
} else if (S.token) connect();
else {
  if (sessionStorage.getItem('pendingInvite')) setAuthMode('register');
  showAuth();
}

// On small screens, tapping outside the slide-out navigation closes it.
$('.chat').addEventListener('click', (e) => {
  if (document.body.classList.contains('nav-open') && !e.target.closest('.nav-toggle') && e.target === e.currentTarget) {
    document.body.classList.remove('nav-open');
  }
});
