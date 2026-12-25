# ពូសុខ ការពារចម្ការ (Uncle Farm Wars)

A Khmer farm-defence game for phone and computer. Farm by day, defend by night, alone or with up to three friends.

- **Accounts**: a name and a password, nothing else.
- **Autosave**: the farm is saved to the account every few seconds during the day, and continues on any device.
- **Co-op**: open a room, share the 6-digit code or the link, and up to 4 players work on the host's farm.

## Run it

Needs [Node.js](https://nodejs.org) 22.13 or newer.

```
npm install
npm start
```

Open http://localhost:8080. Friends on the same Wi-Fi use the other address that `npm start` prints.

Opening `index.html` directly also works, without accounts or co-op. That version saves in the browser only.

## Settings

Set these as environment variables.

| Name | Default | Meaning |
| --- | --- | --- |
| `PORT` | `8080` | Port to listen on |
| `DATA_DIR` | `./data` | Folder for the database with accounts and saves |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front of the server. Set it on a hosting service, or all players share one login limit |

## Putting it online

The game needs a host that runs Node.js. GitHub Pages only serves files, so there the game runs without accounts or co-op.

1. Use a host with a **persistent disk** and point `DATA_DIR` at it. Without one, every restart deletes all accounts.
2. Serve it over **https**, so passwords are encrypted on the way.
3. Run a single copy of the server. Rooms are kept in memory.

Back up the `data` folder. It is in `.gitignore` because it holds the players' accounts: never commit it.

## How it works

| Path | Contents |
| --- | --- |
| `js/game.js` | The game: rules, drawing, sound, menus, co-op sync |
| `js/net.js` | Browser side of accounts, autosave and rooms |
| `server/` | Web server, accounts, SQLite database, rooms |
| `test/` | Server tests, run with `npm test` |

In co-op the host's browser runs the farm and the server passes messages between players. The farm waits while the host's tab is in the background, and the room closes when the host leaves.
