# NewIscord

A real-time group chat app: servers, text channels, direct messages, reactions, presence and typing indicators. Built with Node.js, Express and Socket.IO, with a framework-free browser client.

## Run it

```powershell
npm install
npm start
```

Then open http://localhost:3000. Set `PORT` to use a different port. `npm run dev` restarts the server when you change a file.

To try it with two people on one machine, open `http://localhost:3000` and `http://127.0.0.1:3000` in separate tabs. They count as different sites, so each one keeps its own login.

## Features

- **Accounts:** register and log in. Passwords are hashed with scrypt, and sessions use random bearer tokens.
- **Servers:** create a server, invite people with a link or code (`#/invite/<code>`), leave, rename, delete, and kick members. Every new user joins a shared **Town Square** server automatically.
- **Channels:** the server owner can create and delete text channels.
- **Messages:** sent and received live. You can edit or delete your own (press ↑ in an empty composer to edit your last one). The server owner can delete any message in their server. History loads 50 messages at a time as you scroll up.
- **Formatting:** `**bold**`, `*italic*`, `__underline__`, `~~strike~~`, `||spoiler||`, `` `code` ``, ```` ``` ```` code blocks, `> quotes`, links, image previews, `@mentions` and `:emoji:` shortcodes. All HTML is escaped before formatting is applied.
- **Reactions:** add or remove emoji reactions on any message.
- **Direct messages:** one-to-one conversations. Start one from the DM search box, or type in the message box on anyone's profile card.
- **Presence and typing:** online/offline dots, a member list split into online and offline, and "X is typing…" indicators.
- **Unread tracking:** bold channels and a pill marker for unread messages, plus red badges for mentions and DMs (also counted in the tab title).
- **Layout:** the page works on narrow screens, where navigation slides out from the left.

## Layout

```
server.js            HTTP auth endpoints, Socket.IO event handlers, JSON persistence
public/index.html    App shell
public/app.js        Client state, rendering, routing, socket events
public/markdown.js   Safe chat-markdown renderer
public/styles.css    Styles
data/db.json         Created at runtime. Holds all users, servers and messages
```

## Notes

- Data is stored in `data/db.json`, which is written atomically a moment after each change. Delete the file to start fresh, but stop the server first. If the file is corrupt, the server refuses to start rather than overwrite it.
- Accounts made during development testing (`alice`, `bob`, both with password `testpass123`) are in the local `data/db.json`.
- This is built for small groups. Every message is kept in memory, and the JSON store is rewritten on each change. For heavier use, switch to SQLite or Postgres, and add per-account rate limiting and session expiry.
