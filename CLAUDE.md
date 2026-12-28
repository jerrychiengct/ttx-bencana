# TTX Bencana

Multiplayer disaster tabletop exercise (TTX) for Malaysian agencies. One host screen shows a 3D table; each player commands one agency by tapping on a phone. For all states, not one hospital or district. Full requirements: `docs/requirements.md`.

## Run and test

- `npm install`
- `npm start` serves `public/`
- `npm test` plays a full exercise with computer players
- `npm run test:browser` checks host plus phone in two tabs (first run `npx playwright install chromium`; set `CHROME` to use an installed Chrome)

## Files (plain scripts, no build step)

- `public/sim.js`: the engine. No DOM. All rules, orders (`cmd`), injects, computer players (`bot`), step targets (`MS`), casualties (`CAS`), units (`UNITS`), and `pack`/`unpack` for phone messages.
- `public/text.js`: all wording as `[Bahasa Melayu, English]`, plus the reference shown for each step.
- `public/scene.js`: terrain, the phone's 2D map, and the 3D table (three.js r128).
- `public/app.js`: screens, role panels, the link between phones and host (`openNet`), and the after-action review.
- `public/index.html`: layout and styles.

## How it works

- The host browser runs the only copy of the simulation. Phones send orders and receive state.
- Message topics: `open` (lobby), `hi`, `seat`, `cmd`, `ack`, `bye`, `sa` (core state and units), `sb` (casualties, log, seats).
- `openNet` uses Claude's room when the page runs as a Claude artifact, otherwise BroadcastChannel, which only links tabs in one browser. **There is no internet link between devices outside Claude yet.**
- 1 map unit = 100 m. At 1x the clock runs 6 times real time.

## Next job: public version

1. Host it so any phone can join by QR, with no account or install.
2. Add a real-time server behind `openNet` with the same interface (`lobby`, `open`, `join` returning `send` and `close`).
3. Check every order on the server. Never trust the role or seat a phone claims.
4. Replace the `QR` constant in `app.js`: it is a fixed image of the private Claude artifact link. Generate it from the live address and room code.
5. Keep the session when the host refreshes, and let a dropped phone return to its seat. Today a host refresh ends the session.
6. Test on real Android and iPhone devices. This has not been done.
7. Target: 30 phones in one room, orders on the host screen within 1 second.

## Not built yet (planned for phase 1)

Resource requests between agencies, text radio channels, rewind to a checkpoint, facilitator notes during play.

## Rules that must hold

- Follow Arahan NADMA No. 1 and the KKM Pelan Pengurusan Bencana 2025. Do not invent references. If a rule has no source, label it as proposed.
- Target times in `MS` are proposals, not official standards. The review page says so; keep that line.
- PDRM, JBPM and APM steps come from the NADMA directive only and need checking by their officers. Triage cards need clinical review.
- The KKM plan supports START but does not print its steps. It does not mention JumpSTART.
- Every screen and report shows LATIHAN / EXERCISE.
- Collect a display name only: no IC numbers, no real patient data.
- Keep the default district fictional. Do not publish real critical sites or response gaps.
- No agency logos without written permission.
- Phone control is tap-to-order, not a joystick.
- Every visible string goes in both languages.
