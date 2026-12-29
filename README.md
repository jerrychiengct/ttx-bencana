<img src="docs/pictures/header.jpg" alt="A model table seen from the sea: a tanker crash on a coastal road, fire engines inside the red zone, ambulances beside the medical tent. Title: TTX Bencana, Latihan / Exercise.">

**English** · [Bahasa Melayu](README.ms.md)

A chemical tanker hits a bus on a coast road. The wind is blowing towards three villages. Nine people around one screen have to sort it out, each from their own phone.

TTX Bencana is a disaster tabletop exercise that runs in the browser. The room watches a shared 3D table. Each player scans a code, takes one seat, and gives orders by tapping. There is nothing to install and no account to make.

> [!IMPORTANT]
> **This is an independent project, made solely for training.** It is not made by, associated with, or endorsed by NADMA, KKM, PDRM, JBPM, APM, JKM or any other agency. Agency names, vehicle colours and uniforms appear only so that players recognise who does what.
>
> It is not operational or clinical guidance. The district is fictional and no patient data is used. In a real emergency, call 999.

## Watch the film

<a href="https://ttx-bencana.ttx-bencana.workers.dev/film.mp4"><img src="docs/pictures/film.jpg" alt="Play the film. One ambulance waits beside two red patients. Their signs are on two cards, above the question: Siapa dahulu? Who goes first?"></a>

56 seconds, with sound and no narration. It is made from the app's own 3D table and a fictional incident. The night lighting and camera angles were added for the film.

## How to use it

**With a group**

1. Open <https://ttx-bencana.ttx-bencana.workers.dev> on a computer connected to a projector or TV. Choose a state, then press **Host a session**.
2. Players scan the QR code with a phone camera, or press **Join with a phone** and enter the four-letter code.
3. Each player enters a name and chooses a seat. A first name is enough.
4. The host presses **Start the exercise**. The computer plays the empty seats.
5. Players give orders by tapping their phones. The next step is shown under the role name.
6. The host can pause, change the speed, or add surprises such as media arriving or the wind shifting.
7. At the end, discuss the review together and press **Copy report**. Do this before the host leaves, because the session is then deleted.

**On your own:** press **Play alone**. You start as the Commander and can change seats in the row at the top.

**If a phone drops out:** open the same page again on the same phone. Your seat is kept.

## The host screen

<img src="docs/pictures/host.png" alt="Host screen at minute 28. Smoke drifts east over the command post, fire crews work inside the red ring, and a side panel shows the QR code and nine seats.">

Put this on a projector. It shows the scene, the join code, who is in which seat, and the last few orders. The facilitator can pause, speed up, or send trouble: the media arrive, the wind turns, contaminated people walk into the hospital on their own.

In the picture the wind has just turned, and the smoke is now over the command post.

## The phones

| Commander, minute 11 | Triage, minute 16 | Ambulances, minute 38 |
|:--|:--|:--|
| <img width="270" src="docs/pictures/phone-kom.png" alt="Commander's phone in English: map with zones, and sliders for the red and yellow zone distances"> | <img width="270" src="docs/pictures/phone-mes.png" alt="Triage phone in Bahasa Melayu: a casualty's signs and buttons for the triage colours"> | <img width="270" src="docs/pictures/phone-trans.png" alt="Transport phone in English: five ambulances and where to send them"> |

These pictures are from solo play, where one person can switch between all the seats. Every phone can be in Bahasa Melayu or English, whatever the others use. If a phone drops off the Wi-Fi it comes back to the same seat.

| Seat | Agency | Decides |
|:--|:--|:--|
| Disaster Operations Commander | PDRM | Where the command post goes, how wide the zones are, who may enter the Red Zone |
| Traffic and security | PDRM | Which roads close, and the clear route for ambulances |
| Forward Commander | JBPM | Hazard, rescue, leak and decontamination |
| On-Site Medical Commander | KKM | Where the medical base goes, who is treated first |
| Field triage | KKM | Red, yellow, green or black for each casualty |
| Transport and victim tracking | KKM | Which ambulance takes whom, and to which hospital |
| Hospital Director | KKM | Yellow Alert, Red Alert, medical team, stand down |
| Evacuation and shelter | APM and JKM | Warning, buses, shelter registration |
| District committee chair | District office | Disaster level, operations centre, state help |

Short of nine people? The computer plays the empty seats. One person can also play alone.

## The review

<img src="docs/pictures/review.png" alt="After-action review: 12 of 12 living casualties reached care, with each agency's steps drawn against a target time">

When it ends, everyone gets the same review: what each agency did, when, and which rule it comes from. This run was played entirely by the computer. It hit every target and still collected ten safety issues, so there is still plenty to discuss.

The black marks are target times proposed for this exercise. They are not official standards.

## What it is based on

The command structure follows *Arahan NADMA No. 1*. The medical side follows KKM's *Pelan Pengurusan Bencana 2025*. Both are cited step by step in the review, and [docs/requirements.md](docs/requirements.md) lists the rules with page numbers.

Still to be checked by people who do the job:

- PDRM, JBPM and APM steps come from the directive alone and need review by their officers.
- Triage cards need clinical review.
- Some uniforms and vehicles are unconfirmed. [docs/liveries.md](docs/liveries.md) says which.
- It has been tested with 30 simulated phones, but not yet with real ones in a hall. The checklist is in [docs/phone-test.md](docs/phone-test.md).

## Run it on your own computer

You need [Node.js](https://nodejs.org).

```
npm install
npm start
```

Open the address it prints. To let phones on the same Wi-Fi join, use `npm run start:lan` and open the host screen by the computer's network address, not `localhost`.

`npm test` plays a whole exercise with computer players. The code layout and the other tests are described in [CLAUDE.md](CLAUDE.md).

## About the creator

TTX Bencana is made by [Jerry Chieng Chin Tung](https://github.com/jerrychiengct), as an independent project for disaster training in Malaysia.

I am happy to collaborate with anyone: trainers, responders, designers, developers or translators. Find me on GitHub or [Ko-fi](https://ko-fi.com/jerrychiengct).

The app is free. If it is useful to you, you can [support the developer on Ko-fi](https://ko-fi.com/jerrychiengct). The money goes to the developer personally. It is not a charity or disaster relief collection, and nothing goes to any agency.

## License

Copyright (C) 2026 Jerry Chieng Chin Tung. TTX Bencana is licensed under the [GNU Affero General Public License, version 3](LICENSE) (AGPL-3.0). You can use, change and share it. If you share a changed version, or let others use one over a network, you must offer them its source code under the same license.

The license does not cover the name "TTX Bencana" or the logo, wherever they appear. Give a changed version its own name and logo, so nobody mistakes it for the original. The files in `public/vendor/` keep their own MIT licenses.

## Credits

3D by [three.js](https://threejs.org), codes by [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), type set in [Overpass](https://fonts.google.com/specimen/Overpass). Every picture here comes from the app itself; `node docs/pictures/make.mjs` makes them again.
