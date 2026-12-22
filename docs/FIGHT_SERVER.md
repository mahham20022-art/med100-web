# Medical Fight: live server (no Firebase)

Live play, who's online, invites and recorded runs go through The Tract's edge Worker,
not Firestore. Source: `_src/fight/hub.js` in the `thetract` repo (Durable Object `FightHub`,
SQLite storage, Workers Free plan), routed at `https://med100.thetract.org/fight-api/*`
and deployed by pushing that repo to `main`. Nothing to set up in any console.

- WebSocket `wss://med100.thetract.org/fight-api/ws`: hello / online / invites / rooms.
- `GET /fight-api/runs?tier=N`, `POST /fight-api/runs`: recorded runs (last 500 per rank,
  3 saves per player per minute, fixed shape, only med100.thetract.org and the GitHub Pages
  origin allowed).
- Players are an anonymous id kept in the browser (or the signed-in uid). Only the nickname
  and country flag they choose are shared.
- Client: `js/features/fight-live.js`. If the server is unreachable, the fight still works
  against the practice bot and nothing is saved.

The old Firestore collections (fightRuns, fightRooms, fightLobby) are no longer used; no
Firestore rules are needed for the fight.
