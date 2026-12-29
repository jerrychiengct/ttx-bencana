# Vehicle colours and uniforms

What the 3D table and phone map copy, and how sure we are. Colours are matched by eye from photographs, not from an official paint or uniform specification. Words only: no agency crest or logo is drawn.

| On the table | Drawn as | Source | Status |
|---|---|---|---|
| KKM ambulance (A1 to A4) | Cream van, red and blue chevron band, red AMBULANS sign on blue | [Photo 1](https://commons.wikimedia.org/wiki/File:Toyota_HiAce_(MOH_Malaysia).jpg), [photo 2](https://commons.wikimedia.org/wiki/File:ToyotaHiaceKKM.jpg) | Matches photos |
| Bomba EMRS ambulance (A5) | Dark red van, yellow-orange band, yellow and blue checks | [Photo, Ipoh 2026](https://commons.wikimedia.org/wiki/File:Toyota_Hiace_Emergency_Medical_Rescue_Tender_(EMRS)_in_Malaysia_National_Day_Parade_Day_Ipoh_2026.jpg) | Matches photo |
| Fire engine, rescue tender (B1, B2) | Red, grey shutters, yellow line, red and yellow checks | [Photo, Ipoh 2026](https://commons.wikimedia.org/wiki/File:Hino_Dutro_300_Series_Compact_Fire_Rescue_Tender_(CFRT)_in_Malaysia_National_Day_Parade_Day_Ipoh_2026.jpg) | Matches a compact tender; other models differ |
| HAZMAT unit (HZ) | Same red Bomba livery | None found for this vehicle | **To check with JBPM** |
| Police patrol car (P1, P2) | White, blue slanted blocks, orange checks, blue POLIS | [Photo](https://commons.wikimedia.org/wiki/File:PDRM_-_7th_gen_Honda_City_patrol_car.jpg) | Matches photo |
| APM bus (V1, V2) | White over dark blue, orange line | [APM trucks, 2023](https://commons.wikimedia.org/wiki/File:MAN_TG_trucks_of_Malaysia_Civil_Defence_Force_during_NDP_2023_in_Kuantan.jpg) | Truck colours used; **bus to check with APM** |
| KKM medical team vehicle (M1) | Cream KKM van without the AMBULANS sign | None found | **To check with KKM** |
| Traffic police | White long-sleeved shirt and gloves, black cross strap, dark trousers and cap | [Photo](https://commons.wikimedia.org/wiki/File:RMP_Traffic_Police_and_Bit_Servicemen.jpg), [news photo, 2024](https://paultan.org/2024/03/21/pdrm-gerakkan-200-anggota-ke-142-hotspot-atasi-kesesakan-trafik-waktu-puncak-sepanjang-ramadan/) | Matches photos |
| Police officer at PKTK | Very dark blue jacket worn outside, silver buttons, peaked cap | [Photos of both ways of wearing it, 2024](https://www.erabaru.com.my/2024/02/14/beza-pakaian-seragam-pdrm-tuck-in-dan-tuck-out-lelaki-ini-tanya-abang-polis/) | Matches photos; no real rank is shown |
| Firefighter | Red-orange fire suit, yellow and silver bands, BOMBA on the back, white helmet, one with an air cylinder | [News photo, 2025](https://www.utusanborneo.com.my/2025/03/06/tiga-rumah-terbakar-23-penghuni-hilang-tempat-berteduh), [older photo](https://commons.wikimedia.org/wiki/File:Fire_and_Rescue_Department_of_Malaysia_firefighters_during_exercise.jpg) | Matches photos; some teams wear orange or red helmets |
| Forward Commander (JBPM) | Brown and orange Bomba camouflage, white helmet | [JBPM parade photo](https://www.facebook.com/BombaMalaysia.syed/photos/a.350158721761/10151148081306762/) | Camouflage matches; **which helmet a commander wears is to check with JBPM** |
| HAZMAT crew | Red-orange gas-tight suit, large visor, black boots and gloves | [News photo, 2023](https://www.utusan.com.my/berita/2023/07/16-kes-tumpahan-minyak-bahan-kimia-tahun-ini-jas/) | Matches photo; yellow and white suits are also used |
| EMRS crew | One in Bomba camouflage, one in dark blue T-shirt with camouflage trousers | [EMRS Selangor](https://www.facebook.com/EMRSBombaSelangor/), [crew at work](https://friendsofbombamalaysia.blogspot.com/2016/07/apa-itu-emrs-dalam-jabatan-bomba-dan.html) | Matches photos; the back label is simplified to BOMBA |
| KKM assistant medical officer (ambulance, medical team) | Pale mint working tunic, dark name label, dark blue trousers; black headscarf on one | [Men](https://irapparel.com.my/product/male-pakaian-tugas-klinikal-ptk-medical-assistant-u29-u32-u36-ir-apparel-copy/), [women](https://irapparel.com.my/product/clinical-assistant-pakaian-tugas-klinikal-medical-assistant-wanita-ladies-ir-apparel/) (uniform supplier) | Matches supplier photos; **ambulance teams at some hospitals may dress differently, to check with KKM** |
| KKM medical commander at PKTK | Pale mint shirt, black tie, dark trousers | [Uniform photos](https://artayanaa.blogspot.com/2022/09/uniform-penolong-pegawai-perubatan.html) | Office uniform of an assistant medical officer; **field vest to check with KKM** |
| KKM nurse | White tunic, trousers and headscarf | Seen in news photos, no page recorded | **To check with KKM** |
| APM members | Blue camouflage, or plain royal blue suit; orange beret | [Alor Gajah](https://www.melakahariini.my/apm-alor-gajah-terima-tambahan-aset-tangani-bencana/), [flood team](https://yayasanikhlas.org.my/bencana-banjir-apm-first-responder-bantu-menyelamat/) | Matches photos |

Casualties keep their triage colour. Tents and buildings use plain agency colours, not copied from photographs.

To check by eye after a change: `node test/look.mjs`, then open `test/shots/look-*.png` (`look-uniforms.png` shows every uniform, front and back). The 2024 to 2026 uniform photos were compared from image search results, not from every full page. The colours live in `public/scene.js` (`CHIP`, `FLEET`, `WEAR`, `CAMO`).
