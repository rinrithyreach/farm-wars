# ពូសុខ ការពារចម្ការ (Uncle Farm Wars)

A Khmer farm-defence game for phone and computer. Farm by day, defend by night, alone or with up to three friends. Hold the farm for 90 nights to win.

- **Six characters**: Uncle Sok (ពូសុខ), Aunt Sokha (មីងសុខា), Grandpa Meas (តាមាស), Chantha (ចន្ទា), the boxer Virak (វីរៈ) and the dancer Apsara (អប្សរា).
- **Seven weapons**: the bazooka everyone starts with, and a shotgun, a machine gun, a sniper rifle and three swords to buy at the market.
- **Health and speed**: sugarcane juice, faster shoes, a protective shirt and extra hearts.
- **Accounts**: a name and a password, nothing else.
- **Autosave**: the farm is saved to the account every few seconds, day and night, and continues on any device.
- **Co-op**: open a room, share the 6-digit code or the link, and up to 4 players work on the host's farm.

## Play

The game is plain HTML, CSS and JavaScript with nothing to build. Open `index.html`, or publish the folder on GitHub Pages or any other static host.

Accounts, saves and rooms run on [Firebase](https://firebase.google.com) (Authentication and Realtime Database). If Firebase cannot be reached, the game still runs and saves in the browser.

## Use your own Firebase project

1. Create a project and turn on **Authentication → Sign-in method → Email/Password**. Players only see a name: the game makes up the email address.
2. Create a **Realtime Database** in locked mode.
3. Replace all the text in **Realtime Database → Rules** with [`database.rules.json`](database.rules.json) and publish it. Do this again whenever the file changes.
4. Put the project's web config in `CONFIG` at the top of [`js/net.js`](js/net.js).

The `apiKey` in that config is not a secret. It only says which project to use, and the rules decide what each player may read and write. Never commit a service account key.

## How it works

| Path | Contents |
| --- | --- |
| `js/game.js` | The game: rules, drawing, sound, menus, co-op sync |
| `js/net.js` | Accounts, autosave and rooms on Firebase |
| `database.rules.json` | Who may read and write what |
| `test/` | Tests for those rules |

In co-op the host's browser runs the farm and Firebase passes messages between players. The farm waits while the host's tab is in the background, and the room closes when the host leaves.

## Test the rules

```
npm test
```

This starts the Firebase emulator, so it needs Node.js and Java 21 or newer. It never touches the real project.
