# Disaster tabletop simulator: requirements

Dec 28, 2026 · @Jerry Chieng Chin Tung

A browser-based tabletop exercise (TTX) that any state or district in Malaysia can use as its base trainer: one shared host screen shows the incident area, and each player commands an agency by tapping on a phone.

## Rules the simulator must follow

[Arahan NADMA No. 1](https://www.nadma.gov.my/images/2024/RujukanDalaman/Arahan_NADMA_No_1.pdf) took effect on 1 August 2024 and replaced Arahan MKN No. 20. The rules below are game logic, not optional content.

| Level | Trigger | Komander (PDRM) | Timbalan (JBPM) | Committee and chair |
| --- | --- | --- | --- | --- |
| Tahap I | District can manage, with limited outside help | Ketua Polis Daerah | Ketua Zon Bomba | JPBD: Pegawai Daerah (Residen in Sarawak) |
| Tahap II | More than one district, or needs state resources | Ketua Polis Negeri | Pengarah Bomba Negeri | JPBN: State Secretary |
| Tahap III | More than one state, or complex and needs federal or foreign help | Pengarah Keselamatan Dalam Negeri dan Ketenteraman Awam | Timbalan Ketua Pengarah Operasi | JPBP: Prime Minister or appointed minister |

- **Level:** the committee chair declares it, on the Komander’s recommendation. A wider event stays at the lower level if that level can still manage.
- **PKTK (on-scene post):** opened by the Ketua Polis Daerah. Agencies report here before starting work.
- **PKOB (operations centre):** activated by the committee secretariat, which is APM at district and state level. It may stay open after PKTK closes.
- **Forward Commander:** appointed by the Komander, by expertise, to lead response in the Red Zone.
- **Zones:** the Komander sets the distances. Crossing between zones needs the Komander’s permission, and PDRM controls security and traffic.
- **Media:** stays in the Green Zone. Only the chair, lead agency, Komander or an authorised officer gives statements.
- **Radio:** on-scene and PKOB traffic runs over GIRN.
- **Closing:** the Komander ends the rescue once the site is safe, and the chair ends the operation. An after-action review follows.

*Diagram: Command sits in the Yellow Zone, between the incident and the public (On-scene zones the host map must reproduce · schematic, not to scale)*

Zon Hijau (Green) · Support, relief and volunteer agencies; media and families\
Zon Kuning (Yellow) · Command and agency posts, approved by the Komander\
Zon Merah (Red) · Incident site · Forward Commander leads · Specialist teams only\
PKTK · Komander (PDRM) · Timbalan (JBPM)\
Agency posts · PDRM, JBPM, APM · ATM, SMART\
KKM medical base · Triage and treatment\
Media centre · Family centre · Counselling · Food supply · Rest area · Temporary mortuary

The directive covers floods, landslides, earthquakes, industrial and hazmat events, building collapse, rail accidents, major fires, dam failure, CBRNE, haze and epidemics. Small everyday incidents are excluded. At sea, APMM leads search and rescue under separate arrangements.

## KKM medical rules

Page numbers refer to the printed pages of the [KKM disaster management plan, 2025](https://www.moh.gov.my/images/04-penerbitan/garis-panduan-awam/1_PELAN%20PENGURUSAN%20BENCANA_compressed.pdf). It also supports the case for this app: it asks for regular tabletop or field exercises for tsunami and storm (pp. 108, 111).

| Rule in the plan | What the simulator does | Page |
| --- | --- | --- |
| 999 and hospital calls go to MECC, which dispatches | The first call reaches MECC and starts the ambulances | 77 |
| Hospital Director calls Yellow Alert, then Red Alert once verified, then Stand Down | Hospital capacity rises only after Red Alert | 76, 79 |
| Notice goes from hospital to district operations room, state CPRC, then national CPRC | Each step is a tap, with the time recorded | 75 |
| First medical team leader reports to the Komander and acts as On-Site Medical Commander (OSMC) | Medical teams cannot work before check-in at PKTK | 81 |
| OSMC role passes to the emergency physician on arrival | A handover event with a short briefing | 81 |
| Medical Base Station sits in the Yellow Zone, chosen by wind direction and ambulance access | A base placed downwind or off-road scores badly and exposes staff | 85 |
| Field triage commonly uses START | Triage answers are checked against START | 85 |
| Red and yellow go through the medical base; green goes to a separate treatment area | Sending green casualties to the base slows critical care | 85, 86 |
| Contaminated patients are decontaminated first, unless treatment is more urgent | Contaminated casualties can close a hospital entrance | 98 |
| Bodies are under PDRM; the OSMC has no authority to release them | Only PDRM can move or release bodies | 157, 162 |
| Tahap I, II and III activate the district room, state CPRC and national CPRC | The health chain follows the declared level | 28, 29 |
| An after-action review follows every incident | The review opens when the operation ends | 88 |

## Agencies and roles

Version 1 has nine playable seats, and the computer covers any empty one. Duties follow Lampiran K and L of the directive and Jadual 3.1 and 3.2 of the KKM plan. The phone actions are proposed.

| Seat | Agency | Main duty | Phone actions |
| --- | --- | --- | --- |
| Komander Operasi Bencana | PDRM | Overall on-scene command | Open PKTK, set zones, approve entry, recommend level, end the rescue |
| Traffic and security | PDRM | Cordon, traffic, bodies | Close roads, clear an ambulance route, guard the body holding area |
| Forward Commander | JBPM | Lead rescue, fire and hazmat control | Check the hazard, control the leak, rescue, decontaminate |
| On-Site Medical Commander (OSMC) | KKM | Lead the medical response | Place the medical base, assign treatment, request more teams |
| Medical Search and Rescue Officer (MESARO) | KKM | Triage at the collection point | Read findings, tag each casualty |
| Transport and Victim Tracking Officer | KKM | Move and track casualties | Load ambulances, choose the hospital |
| Hospital Director | KKM | Prepare the hospital | Yellow Alert, Red Alert, notify the health chain, Stand Down |
| Evacuation and shelter | APM with JKM | Move and register residents | Send buses, open the shelter, register families |
| District committee chair | District office | Declare level, release resources | Open PKOB, declare level, request state help, approve statements |

**Added when the scenario needs them**

- **Rescue and manpower:** SMART, ATM, RELA, Bulan Sabit Merah
- **Technical:** JMG (slopes), JPS (floods), MET Malaysia (weather), JAS and Kimia Malaysia (chemicals), Atom Malaysia (radiation), JKR (roads and structures)
- **Utilities and communications:** TNB or the state power company, the water utility, SKMM, JaPen
- **Maritime:** APMM
- **State and federal play:** JPBN and NADMA for Tahap II and III

**More KKM seats for larger groups (p. 87):** Medical Liaison Officer (MELO), separate Transport and Victim Tracking Officers, and Medical Logistic Officer (MEDLOG). At the hospital, add the clinical, administrative and incident coordinators (p. 76).

## How a session runs

The host screen is the shared scene, the phones are the controllers, and the facilitator controls what happens next.

| Screen | Used by | Shows | Controls |
| --- | --- | --- | --- |
| Host (projector, TV or laptop) | Everyone in the room | Map, units, zones, casualties, clock, event feed | None during play |
| Player phone | One role each | Own units, tasks, messages, small map | Orders for that role only |
| Facilitator (tablet or laptop) | Exercise controller | Everything, including hidden events | Start, pause, speed, injects, override |

1. The facilitator picks a scenario and opens a room.
2. Players scan a QR code, enter a name and choose a role.
3. A briefing appears on the host screen, and each phone gets its own role card.
4. The first call arrives. Units travel by road, so arrival times depend on distance and closures.
5. Players give orders by tapping a unit, an action, then a point on the map. The host screen shows the result.
6. The facilitator releases injects such as rain, a second explosion or arriving media.
7. The Komander ends the rescue and the chair closes the operation.
8. The room replays the timeline and completes the after-action review.

## Functional requirements

The Phase column shows when each item is built: 1 is the first playable version.

### Room and controllers

| ID | Requirement | Phase |
| --- | --- | --- |
| F1 | Create a room with a short code and QR | 1 |
| F2 | Join from a phone browser, with no app install or account | 1 |
| F3 | Lock each role to one phone; the facilitator can reassign it | 1 |
| F4 | Let one person hold several roles in a small group | 1 |
| F5 | Reconnect a dropped phone to the same role with nothing lost | 1 |
| F6 | Show each role only the information it would really have | 1 |
| F7 | Allow several players per agency, with a team leader | 2 |

### Command and coordination

| ID | Requirement | Phase |
| --- | --- | --- |
| F8 | Open PKTK and PKOB, and check in agencies on arrival | 1 |
| F9 | Draw Red, Yellow and Green zones on the map and resize them | 1 |
| F10 | Hold units at a zone edge until the Komander approves entry | 1 |
| F11 | Recommend and declare Tahap I, II or III, then change the command seats to match | 1 |
| F12 | Appoint a Forward Commander | 1 |
| F13 | Send structured sitreps from PKTK to PKOB | 1 |
| F14 | Simulate radio channels by text, with an all-agencies channel | 1 |
| F15 | Request, approve and track resources between agencies | 1 |
| F16 | Add push-to-talk voice, radio congestion and radio failure | 3 |

### Units and casualties

| ID | Requirement | Phase |
| --- | --- | --- |
| F17 | Move vehicles and teams by road, with travel time and blocked routes | 1 |
| F18 | Limit each unit by crew, equipment, capacity and task time | 1 |
| F19 | Give each casualty a location, injuries, vital signs and a correct triage colour | 1 |
| F20 | Check adult triage against START; add JumpSTART for children later | 1 |
| F21 | Make casualties deteriorate if treatment or transport is late | 1 |
| F22 | Track casualties from scene to medical base, ambulance and hospital | 1 |
| F23 | Give hospitals limited beds and red-zone capacity | 1 |
| F24 | Handle the dead (tagging, PDRM identification, body holding area), family enquiries and shelter supplies | 2 |
| F25 | Evacuate residents, open a shelter and register families | 1 |
| F31 | Run hospital Yellow Alert, Red Alert and Stand Down, with capacity tied to each | 1 |
| F32 | Test the medical base location against zone, wind and road access | 1 |
| F33 | Track contaminated casualties and decontaminate before treatment | 1 |
| F34 | Hand over the OSMC role when the emergency physician arrives | 2 |
| F35 | Send green casualties to a separate treatment area or clinic | 1 |

### Facilitator

| ID | Requirement | Phase |
| --- | --- | --- |
| F26 | Start, pause, rewind to a checkpoint and change clock speed | 1 |
| F27 | Release injects on a timer, on a trigger or by hand | 1 |
| F28 | Play any empty role | 1 |
| F29 | Add private notes to the timeline during play | 1 |
| F30 | Build and share scenarios without coding | 2 |

## Use in any state

One core engine serves every state; only a small settings file changes. No location is built into the rules.

| ID | Requirement | Phase |
| --- | --- | --- |
| N1 | Pick the state or federal territory when opening a room | 1 |
| N2 | Set the correct district committee chair for that state | 1 |
| N3 | Use a fictional district by default, so no state’s real gaps are shown | 1 |
| N4 | Let organisers rename hospitals, stations and shelters | 2 |
| N5 | Offer hazards that suit the area, such as monsoon flood, storm, tsunami or haze | 2 |
| N6 | Let each state save its own scenarios and share them nationally | 3 |
| N7 | Keep a standard national scenario, so results can be compared fairly | 2 |

The directive names a different chair in the four places below. All other districts use the Pegawai Daerah.

| Place | District committee chair |
| --- | --- |
| Sarawak | Residen |
| Kuala Lumpur | Datuk Bandar |
| Putrajaya | Presiden Perbadanan Putrajaya |
| Labuan | Chief executive, Perbadanan Labuan |

## Map and terrain

Every map object must change what players can do. Scenery with no effect on play comes last.

| Object | Effect in play | Phase |
| --- | --- | --- |
| Roads, bridges, junctions | Set travel time; can be closed, flooded or jammed | 1 |
| Footpaths and tracks | Open to people on foot or 4x4 only | 1 |
| Buildings | Hold occupants; can burn, collapse or become a shelter | 1 |
| Rivers and sea | Block vehicles, need boats, can rise | 1 |
| Hills and slopes | Slow movement, block line of sight, can slide | 1 |
| Trees and forest | Slow access, spread fire, can fall across roads | 1 |
| Rocks and debris | Block routes until cleared | 1 |
| Open ground | Site for PKTK, medical base, parking or helicopter landing | 1 |
| Wind and rain | Move smoke, gas and floodwater | 1 |
| Power lines, gas pipes, water points | Create hazards or supply crews | 2 |
| Day and night | Changes visibility and rescue speed | 2 |

- **Host view:** a tilted 3D map with zoom, rotate and named locations, readable from the back of a training room.
- **Phone view:** a simple flat map, so older phones stay fast.
- **Phase 1 area:** a fictional Malaysian coastal district with a town, a kampung, a hill, a river and a jetty.
- **Phase 2 area:** any real location, using open map data. [MapLibre](https://maplibre.org/maplibre-gl-js/docs/examples/3d-terrain/) supports 3D terrain and raised buildings in a browser.
- **Map licence:** OpenStreetMap must be credited. Its [public tile server](https://operations.osmfoundation.org/policies/tiles/) forbids offline use, so offline maps need our own copy or another provider.

## Scenarios

The recommended first scenario is a chemical tanker crash and fire on a coastal road. It makes police, fire, health, civil defence and the district office depend on each other from the first minutes.

| Scenario | What it trains | Extra agencies | Phase |
| --- | --- | --- | --- |
| Chemical tanker crash and fire | Zoning by wind, decontamination, triage, evacuation | JAS, Kimia Malaysia | 1 |
| Monsoon flood | Early warning, boats, shelters, cut-off villages | JPS, MET Malaysia, RELA | 2 |
| Landslide on a housing area | Long rescue, unstable slope, missing persons | JMG, SMART, JKR | 2 |
| Gas pipeline explosion | Mass burns, many homes affected, hospital overload | Gas operator, TNB | 2 |
| Storm or tsunami warning | Hospital evacuation and warning levels | MET Malaysia, APMM | 2 |
| Severe haze | Air pollution triggers, clinics, public advice | JAS, KPM | 3 |
| High-rise fire or building collapse | Vertical evacuation, trapped victims | SMART, JKR | 3 |
| Ferry accident near shore | Handover between sea and land command | APMM | 3 |

The pipeline scenario has a recent Malaysian reference: Putra Heights, 1 April 2025, where responders treated [110 casualties at two field medical bases](https://journal.ugm.ac.id/v3/AJDHM/article/view/30420/7671).

**Every scenario file needs**

1. Learning objectives, target agencies and expected level
2. Starting map, weather, time and first emergency call
3. Casualty list with injuries, correct triage colour and worsening times
4. Available units with location and arrival time
5. Timed injects, each with the expected response
6. Expected actions, each linked to a directive paragraph or agency SOP
7. End conditions and discussion questions

## Scoring and after-action review

Results should start a discussion, not rank agencies. The directive requires a review after every disaster, so the app should produce the same kind of record.

| Area | Measured automatically |
| --- | --- |
| Command | Time to open PKTK, set zones, appoint a Forward Commander and declare the level |
| Coordination | Agencies that checked in before working, sitreps sent, requests left unanswered |
| Safety | Entries without permission, crews exposed to a hazard, routes set downwind |
| Medical | Triage accuracy, time to first red casualty moved, spread across hospitals, preventable deaths |
| Public | Residents evacuated, shelter opening time, media kept in the Green Zone |

- Record every order, message and movement with a time stamp.
- Replay the session on the host map, with jumps to key decisions.
- Collect three answers from each player: what worked, what did not, what to change.
- Export the report as PDF, with findings, owners and due dates.
- Let the facilitator correct or remove any automatic score.

## Technical, security and content

The number targets below are proposals to confirm in testing.

| ID | Requirement | Phase |
| --- | --- | --- |
| T1 | Run in current Chrome, Safari and Edge, on Android and iPhone | 1 |
| T2 | Support 30 phones in one room | 1 |
| T3 | Show a phone order on the host screen within 1 second | 1 |
| T4 | Keep one server copy of the game state, so all screens agree | 1 |
| T5 | Save the session continuously and recover after a host refresh | 1 |
| T6 | Work on a local network without internet, for halls with weak coverage | 2 |
| T7 | Offer Bahasa Melayu and English, switchable on each phone | 1 |
| T8 | Use large buttons and icons beside colours, for colour-blind players | 1 |
| S1 | Mark every screen, message and report “LATIHAN / EXERCISE” | 1 |
| S2 | Collect a display name only; no IC numbers or real patient data | 1 |
| S3 | Close rooms after use and let the organiser delete the records | 1 |
| S4 | Keep real critical sites and response gaps out of public scenarios | 1 |
| S5 | Agree hosting and access rules with agencies before using real plans | 2 |
| C1 | Have one officer from each agency check its role card and SOP steps | 1 |
| C2 | Store directive rules separately from code, so updates are simple | 1 |
| C3 | Use agency names as labels only; logos need written permission | 1 |

## Phases and decisions

1. **Playable version:** one fictional district usable by any state, the tanker scenario, nine seats, zones, triage, injects, replay and a basic report.
2. **Training version:** scenario builder, real locations, flood, landslide and pipeline scenarios, local-network mode, Tahap II play.
3. **Multi-agency version:** voice radio, several rooms linked as PKTK and PKOB, Tahap III play, maritime handover.

**Decisions needed before building**

- [x] **Phone control:** tap-to-order
- [x] **Audience:** all states, as a base tabletop trainer
- [ ] **First scenario:** chemical tanker crash is assumed; confirm or change
- [ ] **Session length:** 60 to 90 minutes including review (recommended), or a half day?
- [ ] **Hosting:** where the public version will live, so phones can join without an account
- [ ] **Reviewers:** who will check the PDRM, JBPM, KKM, APM and district office content?

**Still to verify**

- The KKM plan names the medical lead in two ways: OSMC in the text and figures, and “Komander Perubatan Operasi Bencana” in Jadual 3.2. This document uses OSMC.
- The plan gives START as the common field method but includes no START steps or JumpSTART. A clinical reviewer should approve the triage cards.
- PDRM, JBPM and APM steps come from the directive only. Their own SOPs have not been checked.
- The communication chart (Lampiran M) came through as text only. Compare reporting lines with the original page.

## Sources

- [Pelan Pengurusan Bencana Peringkat Kementerian Kesihatan Malaysia, 2025](https://www.moh.gov.my/images/04-penerbitan/garis-panduan-awam/1_PELAN%20PENGURUSAN%20BENCANA_compressed.pdf), KKM (chapters 3 to 5 and 9 and the CPRC activation criteria read)

* [Arahan NADMA No. 1: Dasar dan Mekanisme Pengurusan Bencana Negara](https://www.nadma.gov.my/images/2024/RujukanDalaman/Arahan_NADMA_No_1.pdf), NADMA, 1 August 2024
* [Pelan Pengurusan Bencana, Lapangan Terbang Senai, Edisi 2/2025](https://jknjohor.moh.gov.my/jknj/wp-content/uploads/2025/12/Pelan-ERP-LTAS_Edisi-2-2025.pdf), Jabatan Kesihatan Negeri Johor (main text read, later appendices not read)
* [Putra Heights gas explosion case study](https://journal.ugm.ac.id/v3/AJDHM/article/view/30420), AJDHM (search extract only)
* [MapLibre 3D terrain example](https://maplibre.org/maplibre-gl-js/docs/examples/3d-terrain/) (search extract only)
* [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) (search extract only)
