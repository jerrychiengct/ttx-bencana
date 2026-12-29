# TTX Bencana

Multiplayer disaster tabletop exercise (TTX) for Malaysian agencies. One host screen shows a 3D table; each player commands one agency by tapping on a phone. For all states, not one hospital or district. Full requirements: `docs/requirements.md`.

## Run and test

- `npm install`
- `npm start` runs the site and the room server on this computer; `npm run start:lan` also lets phones on the same Wi-Fi join (open the host screen by the computer's network address, not `localhost`, so the QR works)
- `npm run deploy` publishes to Cloudflare (needs the owner's sign-in; ask first)
- `npm test` plays a full exercise with computer players
- `npm run test:server` checks the server directly: forged orders, resends, restart, 30 phones
- `npm run test:phones` runs 1 host and 9 phones in real browser pages (one part: `node test/phones.test.mjs play`)
- `npm run test:browser` checks the fallback without a server, in two tabs
- Browser tests need `npx playwright install chromium` once, or `CHROME` set to an installed Chrome
- `node test/look.mjs` draws each vehicle and uniform close up; sources and unchecked colours are in `docs/liveries.md`
- `node docs/pictures/make.mjs` remakes the pictures in `README.md` and `README.ms.md`; keep the independence disclaimer in both
- Real phones: `docs/phone-test.md`

## Files (plain scripts, no build step)

- `public/sim.js`: the engine. No DOM. All rules, orders (`cmd`), injects, computer players (`bot`), step targets (`MS`), casualties (`CAS`), units (`UNITS`), and `pack`/`unpack` for phone messages.
- `public/text.js`: all wording as `[Bahasa Melayu, English]`, plus the reference shown for each step.
- `public/scene.js`: terrain, the phone's 2D map, and the 3D table (three.js r128).
- `public/app.js`: screens, role panels, the link between phones and host (`openNet`), and the after-action review.
- `public/net.js`: the phone and host side of the server link: reconnecting, and resending orders until answered.
- `public/logo.svg`: the official logo, traced from the owner's image. `logo-180.png` is the phone home-screen icon; `icon.svg` is a simplified version for the browser tab only.
- `public/film.mp4`: the film. Both READMEs link to it on the live site, because GitHub does not play it. `server/worker.js` sends it in parts, which iPhones need.
- `public/vendor/`: unmodified copies of three.js r128 and qrcode-generator 2.0.4.
- `server/room.js`: one room: seats, keys, and every check on a message. No network code.
- `server/worker.js`: Cloudflare Worker and Durable Object: sockets, clock, saving. Settings in `wrangler.jsonc`.
- `public/index.html`: layout and styles.

## How it works

- The server runs the only copy of the simulation, one Durable Object per room code. Host and phones send orders and receive state.
- Each phone has a private random key, and the host has another. The key decides the seat; names prove nothing. Never send a key to another client.
- Every order has an id. The client resends until answered; the server runs each id once.
- A dropped phone keeps its seat until the host frees it. If the host is gone for 60 seconds the exercise pauses, then resumes when it returns.
- Rooms are deleted when the host leaves, or about 12 hours after they were opened.
- Message topics: `hi`, `seat`, `cmd`, `leave`, `ctl` (host controls), `ack`, `me` (own seats), `bye`, `sa` (core state and units), `sb` (casualties, log, seats), `sh` (host only: injects, disconnected seats). `open` (lobby) is used only without the server.
- `openNet` picks Claude's room inside a Claude artifact, then the room server, then BroadcastChannel (tabs in one browser). In the first and last, the host browser still runs the simulation.
- 1 map unit = 100 m. At 1x the clock runs 6 times real time.

## Public version: still open

Live at https://ttx-bencana.ttx-bencana.workers.dev (first published 28 December 2026). Check it with `node test/live.test.mjs <address>`; wait a few minutes after publishing, because new files take time to spread.

1. Anyone who knows the address can host a session. A host PIN is not built.
2. Test on real Android and iPhone devices with `docs/phone-test.md`. Not done yet.
3. Confirm orders reach the host screen within 1 second over the internet, on a normal connection. First live try was on a very slow line (about 8 KB/s): typically 0.3 s, slowest 1.1 to 1.3 s.

## Not built yet (planned for phase 1)

Resource requests between agencies, text radio channels, rewind to a checkpoint, facilitator notes during play.

## Rules that must hold

- Follow Arahan NADMA No. 1 and the KKM Pelan Pengurusan Bencana 2025. Do not invent references. If a rule has no source, label it as proposed.
- Target times in `MS` are proposals, not official standards. The review page says so; keep that line.
- PDRM, JBPM and APM steps come from the NADMA directive only and need checking by their officers. Triage cards need clinical review.
- The KKM plan supports START but does not print its steps. It does not mention JumpSTART.
- Every screen and report shows LATIHAN / EXERCISE.
- The home screen, the review, the copied report and both READMEs say the project is independent, for training only, and not associated with any agency. Keep that text.
- License is AGPL-3.0 (`LICENSE`, unmodified). The name and logo are not covered; both READMEs say so. Add only code and media whose license allows this.
- Collect a display name only: no IC numbers, no real patient data.
- Keep the default district fictional. Do not publish real critical sites or response gaps.
- No agency logos without written permission.
- Phone control is tap-to-order, not a joystick.
- Every visible string goes in both languages.
- The how-to steps and creator section are in the app (`drawInfo`) and both READMEs; change them together. The creator section holds only a name, GitHub and Ko-fi: add no other personal details. Ko-fi wording is "support the developer" / "sokong pembangun", never donate, donor or derma, and says it is not a charity or relief collection.
