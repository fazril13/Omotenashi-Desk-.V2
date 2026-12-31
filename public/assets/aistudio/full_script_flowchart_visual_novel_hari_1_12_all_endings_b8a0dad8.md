# Full Script & Asset Mapping — Visual Novel (Hari 1–12 + 4 Endings) [FINAL — OPSI 2]

Dokumen gabungan ini disusun untuk memudahkan pembuatan *flowchart* dan integrasi di AI Studio. Seluruh aset gambar menggunakan ekstensi `.png`, seluruh dialog `KAMU`, `SUARA HATI`, dan `NARRATOR` berstatus `[Dialog/Teks Only]`, sedangkan VO hanya diberikan untuk karakter **Rui** dan **Hana**.

---

## Ringkasan Aturan Meter, Status & Total Aset

* **Total Aset:** **95 file `.png`** dan **112 file `.mp3`**
* **Tier Meter (per karakter):**
  * `LOW`: `0–1`
  * `MID`: `2–3`
  * `HIGH`: `4–5`
* **Status Relatif (Hari 11–12):**
  * `LEADING_Rui`: `BOND_Rui - BOND_HANA >= 2`
  * `LEADING_HANA`: `BOND_HANA - BOND_Rui >= 2`
  * `TIED / CLOSE`: selisih `0–1`
* **Aturan Penamaan Cabang (Opsi 2):**
  * Label *branch reaction* disamakan dengan nama file tanpa perlu *rename* aset yang sudah tersimpan: **`Beat 2D-A/B/C`** (`b2da/db/dc`), **`Beat 4D-A/B/C`** (`b4da/db/dc`), **`Beat 6D-A/B/C`** (`b6da/db/dc`), dan **`Beat 10D-A/B/C`** (`b10da/db/dc`).
  * Pengecualian tetap pada **`Beat 3E-A/B/C`** (`b3ea/eb/ec`) dan **`Beat 8E-A/B/C`** (`b8ea/eb/ec`) yang sejak awal sudah memakai huruf `E`.
* **Urutan Prioritas Evaluasi Ending (Beat 12A):**
  1. **Ending 4 (Dijauhi Keduanya):** `RED_FLAG >= 2` atau janji ganda (`Beat 8E-C`)
  2. **Ending 1 (Rui):** `BOND_Rui > BOND_Hana` & `COMMIT_Rui = ON`
  3. **Ending 2 (Hana):** `BOND_Hana > BOND_Rui` & `COMMIT_Hana = ON`
  4. **Ending 3 (Netral):** Selain kondisi Ending 1, 2, dan 4

---

## Hari 1 — Check-In Realita

Beat 1A — [CG_ID: day01_b1a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi yang cerah; fokus pada monitor PMS yang menyala, *keycard tray*, dan *nametag* rapi.
[Dialog/Teks Only] SUARA HATI: "Nametag lurus, senyum aman, PMS nyala. Semoga hari ini gak ada boss fight mendadak."

Beat 1B — [CG_ID: day01_b1b.png]
# Visual: *Medium close-up* Sisi Rui: Instruksi Cepat (POV Menoleh ke Kiri); Rui berdiri tegak di dekat monitor dengan ekspresi serius dan profesional.
[day01_b1b.mp3] RUI: "Cepat bawakan daftar tamu hari ini. Kalau antrean menumpuk, jangan panik—tapi juga jangan lama."

Beat 1C — [CG_ID: day01_b1c.png]
# Visual: *Medium close-up* Sisi Hana: Sapaan & Puding (POV Menoleh ke Kanan); Hana muncul santai sambil membawa puding dengan senyum ramah dan menggoda.
[day01_b1c.mp3] HANA: *(nongol sambil bawa puding)* "Eh, anak baru! Lucu banget muka tegang kamu. Nanti temenin aku cek lounge ya, sekalian bantuin milih topping hehe."

Beat 1D — [CG_ID: day01_b1d.png]
# Visual: *Zoomed-out* POV Dual-Presence di balik meja menampilkan keduanya bersama dengan ruang bawah bersih untuk *dialogue box*.
[Dialog/Teks Only] KAMU: "Siap, Kak Rui. Dan... iya, Bu Hana, asal habis briefing beres."

---

## Hari 2 — Kopi & Briefing (**CABANG 1**)

Beat 2A — [CG_ID: day02_b2a.png]
# Visual: First-person sentral dari balik meja resepsionis; dua cangkir berbeda (americano & matcha) terlihat di permukaan meja di dekat monitor PMS.
[Dialog/Teks Only] NARASI: *(Transisi setup pagi sebelum dialog dimulai)*

Beat 2B — [CG_ID: day02_b2b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui menyodorkan *americano* dengan nada datar tapi perhatian.
[day02_b2b.mp3] RUI: "Aku bawa americano ini. Kalau kamu gak kuat begadang, bilang dari awal—aku males cover orang tumbang."

Beat 2C — [CG_ID: day02_b2c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana mengangkat gelas *matcha* dengan senyum percaya diri dan menggoda.
[day02_b2c.mp3] HANA: "Ih, kamu malah ngelirik kopi dia? Ini punyaku matcha susu, lebih enak dan bikin mood naik!"

Beat 2D — [CG_ID: day02_b2d.png] (Layar Pilihan)
# Visual: *Zoomed-out* POV Dual-Presence di balik meja menampilkan Rui kiri dan Hana kanan; ruang bawah bersih untuk *choice UI*.
(Prompt pilihan Cabang 1: `[A]`, `[B]`, atau `[C]`)
- Beat 2D-A [CG_ID: day02_b2da.png] (`[A]` Minum punya Rui — `BOND_Rui +1`):
  [day02_b2da.mp3] RUI: "Hmph... ya sudah, habiskan. Jangan cuma diliatin doang."
- Beat 2D-B [CG_ID: day02_b2db.png] (`[B]` Cicipi punya Hana — `BOND_HANA +1`):
  [day02_b2db.mp3] HANA: "Tuh kan! Seleraku emang paling bener, kamu pinter juga ya."
- Beat 2D-C [CG_ID: day02_b2dc.png] (`[C]` Minum air putih — Netral):
  [Dialog/Teks Only] SUARA HATI: "Aman, lambung juga aman."

---

## Hari 3 — Antrean Sore (Versi Pilihan)

Beat 3A — [CG_ID: day03_b3a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi yang penuh antrean; *foreground* menyorot *printer* struk macet dan monitor PMS aktif.
[Dialog/Teks Only] SUARA HATI: "Antrean sore mengular sampai pintu putar, dan printer struk baru saja macet. Di balik meja ini, satu keputusan kecil bisa mengubah ritme shift—dan tatapan dua orang di sampingmu."

Beat 3B — [CG_ID: day03_b3b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui menatap monitor PMS dengan tegas sambil mengarahkan alur kerja.
[day03_b3b.mp3] RUI: "Geser ke kiri, biar aku yang pegang check-in nya. Kamu tolong double-check—jangan sampai ada yang kelewat."

Beat 3C — [CG_ID: day03_b3c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana bersandar santai dengan senyum ramah dan kooperatif.
[day03_b3c.mp3] HANA: "Biar aku yang sambut tamu, kamu bantu cek reservasinya, ya. Kita pastikan semuanya beres!"

Beat 3D — [CG_ID: day03_b3d.png] (Layar Pilihan)
# Visual: *Zoomed-out* POV Dual-Presence di balik meja menampilkan Rui kiri dan Hana kanan; ruang bawah bersih untuk *choice UI*.
(Prompt pilihan: `[A]` Ikuti Rui, `[B]` Sambut Hana, `[C]` Fokus Printer)

Beat 3E — Reaksi Cabang (Sesuai Pilihan)
- Beat 3E-A [CG_ID: day03_b3ea.png] (`[A]` Ikuti Rui — `BOND_Rui +1`):
  [Dialog/Teks Only] KAMU: "Siap, Satu kartu tertahan di sistem, sisanya sudah jalan."
  [day03_b3ea_rui.mp3] RUI: "Kalau antrean mulai gelisah, cukup beri senyum singkat."
  [day03_b3ea_hana.mp3] HANA: *(menghela napas manja)* "Galak banget sih... ya udah, aku yang cover arah kanan biar gak macet."
- Beat 3E-B [CG_ID: day03_b3eb.png] (`[B]` Sambut Hana — `BOND_HANA +1`):
  [Dialog/Teks Only] KAMU: "Posturnya harus meyakinkan dulu, Bu. Nanti baru tarik napas."
  [day03_b3eb_hana.mp3] HANA: "Sini, sandaran dikit mumpung tamu lagi nunggu—ups, ada telpon. Acting rajin dulu!"
  [day03_b3eb_rui.mp3] RUI: *(melirik tajam)* "Jangan mulai break sebelum printer itu hidup lagi."
- Beat 3E-C [CG_ID: day03_b3ec.png] (`[C]` Fokus Printer — Netral):
  [Dialog/Teks Only] KAMU: "Dua-duanya masuk akal. Aku beresin printer dulu, lalu double-check lagi."
  [day03_b3ec_rui.mp3] RUI: "Cepat. Waktu kita sedikit."
  [day03_b3ec_hana.mp3] HANA: "Semangat ya, rookie! Anggap aja pemanasan."

---

## Hari 4 — Tamu VIP Nyeleneh (**CABANG 2**)

Beat 4A — [CG_ID: day04_b4a.png]
# Visual: First-person sentral dari balik meja resepsionis; *foreground* menyorot layar PMS bertanda kurang *ID* dan *keycard folder* merah.
[Dialog/Teks Only] NARASI: "Tamu VIP sudah datang, tapi satu verifikasi ID belum masuk ke sistem."

Beat 4B — [CG_ID: day04_b4b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui menatap berkas dengan tegas tanpa kompromi.
[day04_b4b.mp3] RUI: "Data tamu ini kurang satu ID. Kita harus tahan dulu sesuai SOP, titik."

Beat 4C — [CG_ID: day04_b4c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana bersandar santai dengan senyum jenaka-manja.
[day04_b4c.mp3] HANA: "Aduh, ribet amat sih. Kasih welcome drink aja dulu, nanti aku yang nego sambil senyum manis."

Beat 4D — [CG_ID: day04_b4d.png] (Layar Pilihan)
# Visual: *Zoomed-out* POV Dual-Presence di balik meja (Rui kiri, Hana kanan).
(Prompt pilihan Cabang 2: `[A]`, `[B]`, atau `[C]`)
- Beat 4D-A [CG_ID: day04_b4da.png] (`[A]` Dukung SOP Rui & rapikan berkas — `BOND_Rui +1`):
  [day04_b4da.mp3] RUI: "Akhirnya masih ada yang bisa mikir jernih.."
- Beat 4D-B [CG_ID: day04_b4db.png] (`[B]` Ikut gaya santai Hana & cairkan suasana — `BOND_HANA +1`):
  [day04_b4db.mp3] HANA: "Nah! Tim chaos berhasil bikin VIP ketawa!"
- Beat 4D-C [CG_ID: day04_b4dc.png] (`[C]` Bilang sistem lagi error biar aman — `RED_FLAG +1`):
  [Dialog/Teks Only] SUARA HATI: "Aduh, tatapan mereka dinginnya nggak main-main."

---

## Hari 5 — Handover Jam 22.00

Beat 5A — [CG_ID: day05_b5a.png]
# Visual: First-person di depan toko di jalanan malam Hakuba yang tenang, diterangi cahaya hangat lampu jalan.
[Dialog/Teks Only] NARASI: "Pukul sepuluh malam. Shift hari ini akhirnya selesai, dan malam ini aku kebetulan pulang searah dengan Rui."

Beat 5B — [CG_ID: day05_b5b.png]
# Visual: Medium close-up Rui dengan pakaian kasual, sedikit menoleh ke arah pemain.
[day05_b5b.mp3] RUI: "Aku cuma mau mampir beli sesuatu sebentar. Jangan salah paham—kalau mau ikut, terserah."

Beat 5C — [CG_ID: day05_b5c.png]
# Visual: Tight close-up tangan Rui yang menyodorkan minuman hangat kepada pemain.
[day05_b5c.mp3] RUI: "Nih, ambil. Malam ini dingin. Jangan sampai besok kamu malah sakit... Aku cuma kebetulan beli lebih."

Beat 5D — [CG_ID: day05_b5d.png]
# Visual: Close-Up Rui menyodorkan minuman hangat kepada pemain dengan malu malu.
[Dialog/Teks Only] SUARA HATI: "Katanya cuma kebetulan beli lebih, tapi Rui bahkan masih menyempatkan diri menyiapkan perhatian kecil seperti ini. Di balik sikap ketusnya, ternyata dia cukup perhatian."

---

## Hari 6 — Selisih Tarif di Laporan (**CABANG 3**)

Beat 6A — [CG_ID: day06_b6a.png]
# Visual: First-person sentral dari meja resepsionis; *foreground* menyorot monitor laporan *audit*, lembar folio, dan sisa bungkus kecil *mochi*.
[Dialog/Teks Only] NARASI: "Angka di laporan mendadak geser tepat sebelum audit turun."

Beat 6B — [CG_ID: day06_b6b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana menyandar santai sambil cengengesan bersalah.
[day06_b6b.mp3] HANA: "Eh... kok angkanya geser? Aku tadi sambil nyemil mochi pas approve... hehehe."

Beat 6C — [CG_ID: day06_b6c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui menatap layar/log dengan ekspresi tajam dan tegas.
[day06_b6c.mp3] RUI: "Siapa pun yang input, harus cepetan koreksi sebelum audit turun."

Beat 6D — [CG_ID: day06_b6d.png] (Layar Pilihan)
# Visual: *Zoomed-out* POV Dual-Presence di balik meja (Rui kiri, Hana kanan).
(Prompt pilihan Cabang 3: `[A]`, `[B]`, atau `[C]`)
- Beat 6D-A [CG_ID: day06_b6da.png] (`[A]` Backup Rui & beresin log bareng — `BOND_Rui +1`):
  [day06_b6da.mp3] RUI: "Makasih... gak usah bilang siapa-siapa, kita tutup malam ini."
- Beat 6D-B [CG_ID: day06_b6db.png] (`[B]` Tutupi keteledoran Hana dengan senyum — `BOND_HANA +1`):
  [day06_b6db.mp3] HANA: "Kamu emang paling ngerti atasanmu. Nanti aku traktir matcha ya!"
- Beat 6D-C [CG_ID: day06_b6dc.png] (`[C]` Lempar tanggung jawab ke shift lain — `RED_FLAG +1`):
  [Dialog/Teks Only] SUARA HATI: "Bad move. Reputasi langsung minus."

---

## Hari 7 — Hujan Deras di Teras

Beat 7A — [CG_ID: day07_b7a.png]
# Visual: First-person di bawah kanopi teras luar hotel saat hujan deras turun membasahi kaca.
[Dialog/Teks Only] NARASI: "Hujan deras tiba-tiba turun saat aku dan Hana keluar mencari camilan sore. Akhirnya, kami terpaksa berteduh di bawah kanopi hotel."

Beat 7B — [CG_ID: day07_b7b.png]
# Visual: Medium close-up Hana tampak *ekspresif* sambil memegangi payungnya yang hampir terlepas tertiup angin.
[day07_b7b.mp3] HANA: "Aaaah! Anginnya kencang banget! Payungku hampir kabur! Hehe~ Ngomong-ngomong, kamu pulang naik apa? Jangan bilang mau ninggalin aku sendirian di sini, ya?"

Beat 7C — [CG_ID: day07_b7c.png]
# Visual: Medium close-up Hana tersenyum manis sambil sedikit memiringkan kepala, tampak sengaja mencari alasan untuk berlama-lama bersama.
[day07_b7c.mp3] HANA: "Kalau begitu, temani aku di pantry dulu, yuk~ Masih ada teh hangat, lho. Lagipula, kapan lagi kita punya alasan buat berduaan selama hujan begini? Hehe~"

Beat 7D — [CG_ID: day07_b7d.png]
# Visual: Close-Up Hana menyodorkan tangan kepada pemain mengajak ikut.
[Dialog/Teks Only] SUARA HATI: "Hana tampaknya sama sekali tak keberatan menunggu hujan reda. Malah, dari senyum jahilnya, sepertinya dia sengaja berharap hujan ini berlangsung sedikit lebih lama."

---

## Hari 8 — Janji Usai Shift (**CABANG 4**)

Beat 8A — [CG_ID: day08_b8a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi cerah pascahujan; *foreground* menampilkan catatan jadwal libur.
[Dialog/Teks Only] NARASI: "Hujan sudah reda, tapi jadwal libur besok mendadak bikin meja resepsionis terasa seperti medan ranjau."

Beat 8B — [CG_ID: day08_b8b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui melontarkan ajakan dengan nada kasual sambil menjaga gengsi.
[day08_b8b.mp3] RUI: "B-besok kita sama-sama libur, kan? mampir ke convenience store bentar, mau ga? Jangan salah paham! Aku cuma mau beli sesuatu, kok."

Beat 8C — [CG_ID: day08_b8c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana mencondongkan badan antusias dan sedikit mendesak.
[day08_b8c.mp3] HANA: "Eh, aku juga mau ngajak kamu makan ramen! Jangan nolak, ya? Aku udah nge-booking meja pojok."

Beat 8D — [CG_ID: day08_b8d.png] (Layar Pilihan)
# Visual: *Zoomed-out* POV Dual-Presence di balik meja (Rui kiri, Hana kanan); ruang bawah bersih untuk *choice UI*.
(Prompt pilihan Cabang 4: `[A]`, `[B]`, atau `[C]`)

Beat 8E — Reaksi Cabang (Sesuai Pilihan)
- Beat 8E-A [CG_ID: day08_b8ea.png] (`[A]` Terima ajakan Rui saja — `BOND_Rui +1`):
  [day08_b8ea.mp3] HANA: "Yah... ya udah, besok giliranku ya. Awas lupa!"
- Beat 8E-B [CG_ID: day08_b8eb.png] (`[B]` Terima ajakan Hana saja — `BOND_HANA +1`):
  [day08_b8eb.mp3] RUI: "Oke. Urusan handover aku catat sendiri."
- Beat 8E-C [CG_ID: day08_b8ec.png] (`[C]` Bilang "iya" ke keduanya biar gak enak — `RED_FLAG +2`):
  [Dialog/Teks Only] SUARA HATI: "Danger zone. Ini resep bad ending."

---

## Hari 9 — Kabar Rotasi Cabang *(Varian Reaksi Meter)*

Beat 9A — [CG_ID: day09_b9a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi sepi dengan cahaya *amber* redup-hangat; berkas catatan rotasi di meja.
[Dialog/Teks Only] SUARA HATI: "Katanya bulan depan ada yang dipindah. Lobi mendadak terasa lebih sunyi."

Beat 9B — [CG_ID: day09_b9b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui menatap dengan ekspresi sedikit melunak.
- Jika `BOND_Rui` HIGH:
  [day09_b9b_high.mp3] RUI: "Kalau rotasi itu beneran terjadi... aku harap kamu gak gampang digantiin."

Beat 9C — [CG_ID: day09_b9c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana tersenyum tanggung—setengah bercanda, setengah sungguhan.
- Jika `BOND_HANA` HIGH:
  [day09_b9c_high.mp3] HANA: "Kalau aku pindah, kamu bakal kangen gak sama aku? Jangan jawab 'enggak', ya..."

Beat 9D — [CG_ID: day09_b9d.png] - Jika `LOW/MID`
# Visual: *Zoomed-out* POV Dual-Presence di balik meja (Rui kiri, Hana kanan)
- Jika `LOW/MID`:
  [day09_b9d_low_rui.mp3] RUI: "Jangan lengah, masih ada sisa shift."
  [day09_b9d_low_hana.mp3] HANA: "Seru ya 9 hari ini."

Beat 9E — [CG_ID: day09_b9e.png] - setelah pilihan terkunci.
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi sepi dengan cahaya *amber* redup-hangat; berkas catatan rotasi di meja.
[Dialog/Teks Only] SUARA HATI: "Satu kalimat dari balik meja ini bikin keputusan besok gak lagi terasa sekadar formalitas."

---

## Hari 10 — Momen Penentu (**CABANG 5 / COMMIT**)

Beat 10A — [CG_ID: day10_b10a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi lengang dengan cahaya *amber* hangat.
[Dialog/Teks Only] NARASI: "Sepuluh hari berjalan di balik meja ini. Malam ini, percakapan tidak lagi berhenti di SOP atau jadwal."

Beat 10B — [CG_ID: day10_b10b.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui menatap lurus dan pelan.
[day10_b10b.mp3] RUI: "Jangan salah paham, ya... Tapi selama sepuluh hari ini, shift jadi terasa lebih ringan sejak ada kamu."

Beat 10C — [CG_ID: day10_b10c.png]
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana tampak lebih hangat dan sungguhan.
[day10_b10c.mp3] HANA: "Tau nggak? Kayaknya aku mulai ketagihan ngandelin kamu. Bukan cuma pas kerja, tapi… mungkin di luar jam kantor juga. Hihi~"

Beat 10D — [CG_ID: day10_b10d.png] (Layar Pilihan Commit)
# Visual: *Zoomed-out* POV Dual-Presence di balik meja (Rui kiri, Hana kanan).
(Prompt pilihan Cabang 5: `[A]`, `[B]`, atau `[C]`)
- Beat 10D-A [CG_ID: day10_b10da.png] (`[A]` Pilih Rui — `COMMIT_Rui = ON`, `BOND_Rui +1`):
  [Dialog/Teks Only] SUARA HATI: "Aku tidak tahu kapan perasaan ini dimulai. Yang kutahu, sekarang aku selalu ingin bertemu dengannya."
- Beat 10D-B [CG_ID: day10_b10db.png] (`[B]` Pilih Hana — `COMMIT_HANA = ON`, `BOND_HANA +1`):
  [Dialog/Teks Only] SUARA HATI: "Ah… ternyata melihatnya tersenyum saja sudah cukup membuat hariku menyenangkan."
- Beat 10D-C [CG_ID: day10_b10dc.png] (`[C]` Tahan diri / kasih sinyal ambigu — Netral):
  [Dialog/Teks Only] SUARA HATI: "Lebih baik begini saja… sebelum semuanya menjadi terlalu rumit."

Beat 10E — [CG_ID: day10_b10e.png] - setelah pilihan terkunci.
# Visual: *Framing* tenang di balik meja resepsionis setelah pilihan terkunci.
[Dialog/Teks Only] SUARA HATI: "Aku tidak tahu apa yang akan terjadi setelah malam ini. Namun, setiap kata yang terucap mungkin sudah menentukan akhirnya."

---

## Hari 11 — Gladi Bersih Closing *(Varian Reaksi Meter)*

Beat 11A — [CG_ID: day11_b11a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi hampir kosong; monitor PMS mode *pre-closing* dan tumpukan folio rapi.
[Dialog/Teks Only] SUARA HATI: "Malam gladi bersih closing. Berkas di meja sudah hampir beres, tapi tatapan di sisi kiri dan kanan terasa jauh lebih berat dari biasanya."

Beat 11B — [CG_ID: day11_b11b.png] - Jika `LEADING_RUI`
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kiri); Rui memegang pulpen/berkas dengan tatapan tegas namun menahan jeda.
- Jika `LEADING_RUI`:
  [day11_b11b_lead.mp3] RUI: "Besok closing lebih awal, jadi… tetap di sini sampai aku selesai. Hmph, anggap saja ini instruksi kerja!"

Beat 11C — [CG_ID: day11_b11c.png] - Jika `LEADING_HANA`
# Visual: *Medium close-up* di sisi dalam meja (POV Menoleh ke Kanan); Hana bersandar dengan senyum jenaka yang melunak.
- Jika `LEADING_HANA`:
  [day11_b11c_lead.mp3] HANA: "Besok kita bicara serius, oke? Jangan gugup dulu. Aku janji nggak akan gigit… kecuali kamu memang minta. Hehe!"

Beat 11D — [CG_ID: day11_b11d.png] - Jika `TIED / CLOSE`
# Visual: *Zoomed-out* POV Dual-Presence di balik meja (Rui kiri, Hana kanan).
- Jika `TIED / CLOSE`:
  [day11_b11d_rui.mp3] RUI: "Kamu masih belum mutusin?"
  [day11_b11d_hana.mp3] HANA: "Heh, plot twist banget ya ending kita."

Beat 11E — [CG_ID: day11_b11e.png] - setelah pilihan terkunci.
# Visual: *Framing* tenang di balik meja resepsionis setelah pilihan terkunci.
[Dialog/Teks Only] SUARA HATI: "Satu demi satu persiapan telah usai. Babak terakhir tinggal menunggu giliran."

---

## Hari 12 — Closing Shift & Ending (**CABANG 6 — Edisi Spesial**)

Beat 12A — [CG_ID: day12_b12a.png]
# Visual: First-person sentral dari balik meja resepsionis menghadap lobi lengang; monitor PMS status *closed* dan cahaya menyesuaikan *route* akhir.
[Dialog/Teks Only] NARASI: *(Transisi jam closing menuju evaluasi rute ending: Ending 1 / Ending 2 / Ending 3 / Ending 4)*

---

# ENDING 1 — RUI ROUTE (12-BEAT + POST-ENDING)
# Syarat: BOND_Rui > BOND_Hana & COMMIT_Rui = ON

## SCENE 1: PANTRY LANTAI DASAR (23.15)

[CG_ID: RUI_END_01_PANTRY_POUR.png]
# Visual: First-person POV di ambang pantry remang (cahaya amber). Rui berblazer kerja, sedikit lelah, menuang air panas ke dua mug.
[RUI_01_01.mp3] RUI: "Eh? Kamu belum naik?"
[Dialog/Teks Only] KAMU: "Harusnya aku yang tanya begitu. Kamu sendiri belum istirahat?"

[DIALOGUE-ONLY — hold CG: RUI_END_01_PANTRY_POUR.png]
[RUI_01_03.mp3] RUI: "Aku cuma mau bikin minum."
[Dialog/Teks Only] KAMU: "Kenapa ada dua gelas?"
[RUI_01_05.mp3] RUI: "...Kebetulan aja. Aku kira kamu mungkin masih di bawah."

[CG_ID: RUI_END_02_OFFER_MUG.png]
# Visual: First-person POV di ambang pantry remang (cahaya amber). Tangan Rui mengulurkan kopi hangat yang mengepul tipis ke arah kamera.
[RUI_02_01.mp3] RUI: "Nih. Daripada kamu berdiri bengong."
[Dialog/Teks Only] KAMU: "Makasih. Kamu ternyata perhatian juga."
[RUI_02_03.mp3] RUI: "Jangan salah paham. Aku cuma nggak mau ada rekan kerja yang tumbang."

[CG_ID: RUI_END_03_PANTRY_STAY.png]
# Visual: Tight medium close-up, Rui memegang mug sambil sedikit menoleh/memanggil defensif, pipi merona tipis.
[RUI_03_01.mp3] RUI: "Hei... mau ke mana?"
[Dialog/Teks Only] KAMU: "Balik ke kamar. Kenapa?"
[RUI_03_03.mp3] RUI: "Belum selesai minumnya. Ya sudah, habiskan dulu. Aku juga belum selesai."

[DIALOGUE-ONLY — hold CG: RUI_END_03_PANTRY_STAY.png]
[Dialog/Teks Only] NARRATOR: (Dia selalu punya alasan kecil untuk menahanku beberapa menit lebih lama. Entah sejak kapan, aku mulai berharap alasan itu tidak pernah habis.)

## SCENE 2: BALKON KAYU (23.30)

[CG_ID: RUI_END_04_BALCONY_ASK.png]
# Visual: Side-angle di balkon kayu malam Hakuba. Rui telinga memerah tipis, melirik ke samping.
[RUI_04_01.mp3] RUI: "Anginnya dingin juga malam ini."
[Dialog/Teks Only] KAMU: "Kamu kelihatannya capek."
[RUI_04_03.mp3] RUI: "...Kalau gitu, jangan diliatin terus."

[DIALOGUE-ONLY — hold CG: RUI_END_04_BALCONY_ASK.png]
[RUI_04_04.mp3] RUI: "Besok kita libur, kamu ada rencana?"
[Dialog/Teks Only] KAMU: "Belum. Kenapa?"
[RUI_04_06.mp3] RUI: "Kamu mau nggak nemenin aku ngecek stok di toko depan? Kalau sendirian males... apalagi kalau ketemu orang aneh."
[Dialog/Teks Only] KAMU: "Bilang aja pengin jalan sama aku."
[RUI_04_08.mp3] RUI: "Siapa yang bilang begitu?! Aku cuma bilang NE-ME-NIN. Bedanya jauh, ya."
[Dialog/Teks Only] KAMU: "Oke. Aku temani."
[RUI_04_10.mp3] RUI: "...Bagus."
[Dialog/Teks Only] NARRATOR: (Dia memalingkan wajah ke arah pemandangan, menyembunyikan senyum kecil yang tipis sekali.)

## SCENE 3: LORONG VENDING MACHINE (23.45)

[CG_ID: RUI_END_05_VENDING_HAND.png]
# Visual: First-person POV di depan vending machine bercahaya biru-kuning. Rui mengulurkan kaleng minuman dengan ekspresi santai/sedikit menggoda.
[RUI_05_01.mp3] RUI: "Pilih satu. Aku traktir."
[Dialog/Teks Only] KAMU: "Wah, tumben baik."
[RUI_05_03.mp3] RUI: "Yaudah kalau gamau."
[Dialog/Teks Only] KAMU: "Eh, jangan! Aku pilih yang ini."
[RUI_05_05.mp3] RUI: "Nih. Pilihanmu ternyata masih bisa diterima."
[Dialog/Teks Only] KAMU: "Makasih ya."

[CG_ID: RUI_END_06_VENDING_BLUSH.png]
# Visual: Tight close-up, Rui kaget/salting, mata sedikit melebar, pipi dan telinga merah.
[Dialog/Teks Only] KAMU: "Kalau boleh pilih, sebenarnya aku lebih suka ditraktir kamu daripada minuman ini."
[RUI_06_02.mp3] RUI: "...Hah?"
[Dialog/Teks Only] KAMU: "Minumannya bonus."
[RUI_06_04.mp3] RUI: "Jangan sembarangan ngomong begitu... karena aku bisa salah paham."
[Dialog/Teks Only] KAMU: "Kalau memang maksudku begitu?"

[DIALOGUE-ONLY — hold CG: RUI_END_06_VENDING_BLUSH.png]
[RUI_06_06.mp3] RUI: "...Kamu curang."
[Dialog/Teks Only] NARRATOR: (Dia mungkin biasanya dingin, tapi kalau lagi salting, dia orang paling lucu yang pernah aku lihat.)

## SCENE 4: DEK LAMPU JALAN ALPINE (00.05)

[CG_ID: RUI_END_07_DECK_VULNERABLE.png]
# Visual: Medium close-up di bawah lampu jalan hangat, Rui menunduk memegang lengan bajunya, guard turun.
[RUI_07_01.mp3] RUI: "Hei... selama ini, kamu pernah merasa bosan bekerja denganku?"
[Dialog/Teks Only] KAMU: "Kalau jujur, justru aku selalu menantikan shift bareng kamu."

[DIALOGUE-ONLY — hold CG: RUI_END_07_DECK_VULNERABLE.png]
[RUI_07_03.mp3] RUI: "...Begitu, ya? Jujur, dulu aku pikir cukup sampai rekan kerja aja. Lebih mudah, nggak perlu khawatir kalau seseorang tiba-tiba menjauh."
[RUI_07_04.mp3] RUI: "Tapi sekarang, setiap shift selesai, rasanya ada sesuatu yang kurang kalau harus berpisah."
[RUI_07_05.mp3] RUI: "Kalau aku boleh sedikit egois... aku ingin besok kita bertemu lagi. Lusa juga. Dan hari-hari setelahnya."
[Dialog/Teks Only] KAMU: "Rui, aku juga menginginkan hal yang sama."

## SCENE 5: CONFESSION (00.10)

[CG_ID: RUI_END_08_CONFESS_BUILD.png]
# Visual: First-person POV di bawah lampu jalan, Rui menatap lurus dengan cemas namun penuh perhatian.
[Dialog/Teks Only] KAMU: "Rui, ada sesuatu yang ingin kukatakan."
[RUI_08_02.mp3] RUI: "...Apa?"
[Dialog/Teks Only] KAMU: "Selama ini, aku selalu merasa bahagia setiap kali bersamamu. Rui... aku suka kamu."

[CG_ID: RUI_END_09_CONFESS_SHOCK.png]
# Visual: EXTREME CLOSE-UP (Key Asset) — Rui membeku, mata melebar berkaca-kaca, napas tertahan, blush penuh.
[Dialog/Teks Only] KAMU: "Aku suka caramu memperhatikan orang lain, caramu berusaha meski lelah, bahkan caramu selalu menyangkal saat peduli."
[Dialog/Teks Only] KAMU: "Aku ingin tetap bersamamu, bahkan setelah kita meninggalkan hotel ini. Rui... kamu mau jadi pacar aku?"

[DIALOGUE-ONLY — hold CG: RUI_END_09_CONFESS_SHOCK.png]
[RUI_09_03.mp3] RUI: "...Kamu benar-benar menyebalkan. Kenapa harus mengatakannya sekarang?"
[Dialog/Teks Only] KAMU: "Maaf..."
[RUI_09_05.mp3] RUI: "Jangan minta maaf dulu! ...A-aku juga suka kamu. Aku sudah coba menganggapmu cuma rekan kerja, tapi ternyata nggak bisa."
[Dialog/Teks Only] KAMU: "Jadi?"
[RUI_09_07.mp3] RUI: "...Iya. Aku mau. Tapi ada satu syarat: jangan sampai staf lain tahu dulu."
[Dialog/Teks Only] KAMU: "Baik, Bu Rui."
[RUI_09_09.mp3] RUI: "Jangan panggil aku begitu!"

[CG_ID: RUI_END_10_HOLD_HANDS.png]
# Visual: Extreme close-up kedua tangan bertaut, wajah Rui tersenyum manis yang hangat, dan wajah memerah jelas.
[RUI_10_01.mp3] RUI: "Rasanya sedikit aneh..."
[Dialog/Teks Only] KAMU: "Aneh bagaimana?"
[RUI_10_03.mp3] RUI: "Biasanya kita berjalan berdampingan sebagai rekan kerja."
[RUI_10_04.mp3] RUI: "Tapi mulai sekarang...Aku bisa menggenggam tanganmu tanpa harus cari alasan."
[Dialog/Teks Only] KAMU: "Kalau begitu, jangan dilepaskan."
[RUI_10_06.mp3] RUI: "Dasar bodoh....Memangnya aku ingin melepaskannya?"

[DIALOGUE-ONLY — hold CG: RUI_END_10_HOLD_HANDS.png]
[Dialog/Teks Only] NARRATOR: (Di tengah dinginnya malam, tangannya terasa begitu hangat. Untuk pertama kalinya, aku tidak perlu menebak-nebak lagi apa yang sebenarnya ia rasakan.)

## EPILOG: PAGI DI PANTRY (09.00)

[CG_ID: RUI_END_11_EPILOG_COFFEE.png]
# Visual: Di depan toko di bawah pohon sakura yang mekar. Rui pakaian kasual, memegang kaleng kopi, tersenyum gemas.
[RUI_11_01.mp3] RUI: "Ini minum dulu. Aku udah beliin buat kamu."
[Dialog/Teks Only] KAMU: "Terima kasih, sayang."

[CG_ID: RUI_END_12_EPILOG_HAND.png]
# Visual: Medium close-up, Rui pakaian kasual mengulurkan tangan ke arah pemain dengan senyum lembut.
[RUI_12_01.mp3] RUI: "Ayo. Nanti tokonya keburu ramai."
[Dialog/Teks Only] KAMU: "Siap, pacarku."

[CG_ID: RUI_END_13_POST_ENDING.png]
# Visual: Extreme close-up, Rui mata berbinar, serta rona merah halus di pipi. Rambut tampak tertiup angin, memberi kesan kasual dan hidup di luar ruangan.
[Dialog/Teks Only] NARRATOR: (Kali ini ada yang berbeda. Rui masih saja berpura-pura tenang, sesekali mengalihkan wajah saat aku menatapnya. Namun, jemarinya tetap erat menggenggam tanganku—seolah diam-diam ia tak ingin momen ini berakhir.)
# END — RUI ROUTE: TOGETHER, BEYOND THE SHIFT.

---

# ENDING 2 — HANA ROUTE (12-BEAT + POST-ENDING)
# Syarat: BOND_Hana > BOND_Rui & COMMIT_Hana = ON

## SCENE 1: LINEN & TEA ROOM (23.10)

[CG_ID: HANA_END_01_LINEN_BREW.png]
# Visual: First-person POV di ruang linen/teh hangat (lampu gantung lembut). Hana berambut perak pendek, kardigan krem, menyeduh teh herbal sambil menyusun tumpukan handuk.
[HANA_01_01.mp3] HANA: "Nah! Ketahuan juga kamu masih muter-muter di lantai bawah."
[Dialog/Teks Only] KAMU: "Harusnya aku yang tanya begitu. Shift kamu kan udah selesai."

[DIALOGUE-ONLY — hold CG: HANA_END_01_LINEN_BREW.png]
[HANA_01_03.mp3] HANA: "Iya, tapi tadi aku udah beli matcha dua loh. Sayang kalau nggak dihabisin."
[Dialog/Teks Only] KAMU: "Kamu sengaja nungguin aku?"
[HANA_01_05.mp3] HANA: "Hehe, anggap aja bonus layanan *after-hours*. Jarang-jarang lho aku nyiapin sendiri."

[CG_ID: HANA_END_02_OFFER_WARMTH.png]
# Visual: First-person POV di ruang linen. Hana menyodorkan cangkir teh hangat sambil mencondongkan badan sedikit dengan senyum jahil.
[HANA_02_01.mp3] HANA: "Ini pegang dulu. Jangan sampai tanganmu kaku pas pegang kunci kamar."
[Dialog/Teks Only] KAMU: "Makasih, Hana. Kamu selalu tau waktunya."
[HANA_02_03.mp3] HANA: "Iya dong. Kalau soal baca suasana, aku yang paling depan."

[CG_ID: HANA_END_03_LINEN_LINGER.png]
# Visual: Tight medium close-up, Hana bersandar di rak handuk, menatap lurus dengan mata berbinar dan pipi merona tipis.
[HANA_03_01.mp3] HANA: "Eh... buru-buru banget mau naik?"
[Dialog/Teks Only] KAMU: "Nggak juga. Cuma nggak mau ganggu waktu istirahat kamu aja."
[HANA_03_03.mp3] HANA: "Justru kalau sendirian di sini berisik sama suara kipas. Temenin aku lima menit lagi, ya?"

[DIALOGUE-ONLY — hold CG: HANA_END_03_LINEN_LINGER.png]
[Dialog/Teks Only] NARRATOR: (Di balik energinya yang selalu penuh, Hana jarang meminta ditemani. Kalimat kecil itu bikin aku sadar dia juga butuh sandaran.)

## SCENE 2: JENDELA PANORAMA SAMPING (23.25)

[CG_ID: HANA_END_04_WINDOW_VIEW.png]
# Visual: Side-angle di depan jendela kaca besar menghadap lereng bersalju. Hana menempelkan telapak tangan ke kaca, tersenyum lembut.
[HANA_04_01.mp3] HANA: "Lihat deh, alat perata saljunya baru lewat. Sunyi banget ya."
[Dialog/Teks Only] KAMU: "Kamu kelihatan lebih tenang di sini."
[HANA_04_03.mp3] HANA: "Soalnya nggak ada tamu yang harus aku hibur. Cuma ada kamu."

[DIALOGUE-ONLY — hold CG: HANA_END_04_WINDOW_VIEW.png]
[HANA_04_04.mp3] HANA: "Besok libur, kamu ada rencana ke desa?"
[Dialog/Teks Only] KAMU: "Belum. Ada apa?"
[HANA_04_06.mp3] HANA: "Ikut aku cari roti lapis sama mampir ke kios kecil di ujung jalan, yuk! Kalau sendirian tuh rasanya kurang rame."
[Dialog/Teks Only] KAMU: "Bilang aja kamu pengin punya teman jalan."
[HANA_04_08.mp3] HANA: "Ketahuan ya? Tapi beneran, jalan sama kamu tuh ritmenya pas."
[Dialog/Teks Only] KAMU: "Oke, aku ikut."
[HANA_04_10.mp3] HANA: "Sip! Nanti aku yang atur rutenya, kamu tinggal bawa semangat."
[Dialog/Teks Only] NARRATOR: (Dia menoleh sambil menahan tawa kecil, seolah rencana besok sudah ia susun sejak beberapa hari lalu.)

## SCENE 3: SUDUT KULKAS & STICKY NOTE (23.40)

[CG_ID: HANA_END_05_SNACK_PICK.png]
# Visual: First-person POV di depan kantin staf. Hana mengulurkan snack.
[HANA_05_01.mp3] HANA: "Giliran aku yang traktir! Pilih satu, terus bebas ambil camilan di rak atas."
[Dialog/Teks Only] KAMU: "Tumben royal. Ada perayaan apa?"
[HANA_05_03.mp3] HANA: "Perayaan kita bertahan melewati minggu tersibuk! Ayo, jangan ragu."
[Dialog/Teks Only] KAMU: "Kalau gitu aku ambil yang ini."
[HANA_05_05.mp3] HANA: "Cocok. Aku juga nulis catatan kecil buat kamu di sebelah situ."
[Dialog/Teks Only] KAMU: "Bacaannya apa?"

[CG_ID: HANA_END_06_NOTE_BLUSH.png]
# Visual: Tight close-up, Hana menutup wajah sebelah dengan tangan, mata melirik malu-malu, telinga memerah.
[Dialog/Teks Only] KAMU: "'Jangan lupa tidur, ya.' ...Sesimpel itu?"
[HANA_06_02.mp3] HANA: "Eh—jangan dibaca keras-keras!"
[Dialog/Teks Only] KAMU: "Kenapa? Bagus kok."
[HANA_06_04.mp3] HANA: "Soalnya kalau kutulis yang sebenarnya... bisa ketahuan aku mikirin kamu terus."
[Dialog/Teks Only] KAMU: "Berarti tulisannya kurang panjang."

[DIALOGUE-ONLY — hold CG: HANA_END_06_NOTE_BLUSH.png]
[HANA_06_06.mp3] HANA: "Ishh, kamu tuh kalau ngebales suka nggak pakai rem..."
[Dialog/Teks Only] NARRATOR: (Hana terbiasa menyembunyikan perasaannya di balik candaan. Namun, kali ini, hatinya berbicara lebih dulu daripada kata-katanya.)

## SCENE 4: TERAS SAMPING KABIN (00.00)

[CG_ID: HANA_END_07_LANTERN_HONEST.png]
# Visual: Medium close-up di jalan setapak bersalju tipis dengan deretan lentera hangat, Hana menunduk kedua tangan saling menggenggam, suara lirih.
[HANA_07_01.mp3] HANA: "Hei... boleh jujur nggak? Kadang aku capek pura-pura selalu ceria."
[Dialog/Teks Only] KAMU: "Kamu nggak harus begitu di depan aku."

[DIALOGUE-ONLY — hold CG: HANA_END_07_LANTERN_HONEST.png]
[HANA_07_03.mp3] HANA: "Aku takut kalau aku berhenti bercanda, orang-orang bakal pergi atau ngerasa canggung."
[HANA_07_04.mp3] HANA: "Tapi sama kamu... diam pun nggak bikin aku panik. Rasanya aman."
[HANA_07_05.mp3] HANA: "Kalau boleh minta satu hal, aku pengin cerita-cerita kayak gini nggak berhenti pas kerjaan kita selesai."
[Dialog/Teks Only] KAMU: "Aku juga mau tetap ada di sebelahmu, Hana."

## SCENE 5: JALAN SETAPAK BERLENTERA (00.15)

[CG_ID: HANA_END_08_LANTERN_BUILD.png]
# Visual: First-person POV di jalan setapak bersalju tipis dengan deretan lentera hangat, Hana berhenti dan menatap lurus penuh harap.
[Dialog/Teks Only] KAMU: "Hana, sebelum kita balik ke penginapan, ada yang mau aku bilang."
[HANA_08_02.mp3] HANA: "Hmm? Tumben suaramu pelan banget."
[Dialog/Teks Only] KAMU: "Setiap hari kerja jadi lebih ringan karena ada kamu. Hana... aku suka kamu."

[CG_ID: HANA_END_09_LANTERN_HEART.png]
# Visual: EXTREME CLOSE-UP (Key Asset) — Hana terpaku di bawah cahaya lentera, mata berkaca-kaca haru, kedua tangan di dada, pipi memerah.
[Dialog/Teks Only] KAMU: "Aku suka caramu menjaga semua orang, bahkan saat kamu sendiri butuh dikuatkan."
[Dialog/Teks Only] KAMU: "Aku mau melangkah bareng kamu setiap harinya. Hana... mau ga jadi pacar aku?"

[DIALOGUE-ONLY — hold CG: HANA_END_09_LANTERN_HEART.png]
[HANA_09_03.mp3] HANA: "Kamu... beneran ngomong gitu di tempat seterang ini?"
[Dialog/Teks Only] KAMU: "Iya. Nggak ada yang aku tutupi."
[HANA_09_05.mp3] HANA: "Padahal aku udah latihan nahan diri biar nggak duluan bilang... soalnya aku udah suka kamu dari lama."
[Dialog/Teks Only] KAMU: "Jadi?"
[HANA_09_07.mp3] HANA: "Mau! Mau banget! Tapi jangan salahkan aku kalau nanti aku jadi suka pamer pacar, ya!"
[Dialog/Teks Only] KAMU: "Deal."
[HANA_09_09.mp3] HANA: "Yeay! Eh, maksudnya... sip, kesepakatan resmi."

[CG_ID: HANA_END_10_LANTERN_HANDS.png]
# Visual: Extreme close-up tangan meraih wajah Hana, Hana tersenyum hangat penuh kelegaan dengan rona merah jelas.
[HANA_10_01.mp3] HANA: "Lucu ya, tadinya aku kira tanganku bakal beku."
[Dialog/Teks Only] KAMU: "Sekarang?"
[HANA_10_03.mp3] HANA: "Hangat banget. Nggak perlu lagi nyari alasan buat pegang tangan kamu."
[HANA_10_04.mp3] HANA: "Sekarang aku bisa gandeng kamu terang-terangan di jalan ini."
[Dialog/Teks Only] KAMU: "Jangan dilepas."
[HANA_10_06.mp3] HANA: "Nggak akan. Kamu udah resmi jadi milikku."

[DIALOGUE-ONLY — hold CG: HANA_END_10_LANTERN_HANDS.png]
[Dialog/Teks Only] NARRATOR: (Di sepanjang jalan berlentera itu, langkah kami akhirnya seirama. Tidak ada lagi senyum yang harus disembunyikan.)

## EPILOG: MEJA SARAPAN JENDELA KABIN (08.45)

[CG_ID: HANA_END_11_EPILOG_BREAKFAST.png]
# Visual: Cahaya pagi cerah di pedesaan. Hana berpakaian kasual hangat, memegang onigiri, tersenyum lebar.
[HANA_11_01.mp3] HANA: "Selamat pagi! Ini aku bawa sarapan buat kamu."
[Dialog/Teks Only] KAMU: "Makasih banyak, sayang."

[CG_ID: HANA_END_12_EPILOG_INVITE.png]
# Visual: Medium close-up, Hana berpakaian kasual mengulurkan tangan ke arah pemain dengan senyum lembut penuh ajakan.
[HANA_12_01.mp3] HANA: "Yuk! Cuacanya bagus banget buat jalan-jalan sama pacar baru!"
[Dialog/Teks Only] KAMU: "Ayo, pacarku."

[CG_ID: HANA_END_13_POST_ENDING.png]
# Visual: Extreme close-up, Hana memegang setangkai mawar putih—mata berbinar, serta senyum tipis tertutup. Rambut tampak bervolume dan sedikit mengembang ke samping.
[Dialog/Teks Only] NARRATOR: (Hana tak bisa menyembunyikan kegembiraannya. Sesekali ia menarik tanganku dengan semangat, mengajakku melangkah lebih cepat. Sepertinya, ia sudah punya banyak rencana untuk hari pertama kita sebagai pasangan.)
# END — HANA ROUTE: SUNLIGHT AFTER THE SHIFT.

---

# ENDING 3 — NETRAL (POV Dual-Presence Solid)
# Kondisi: Selain kondisi Ending 1, 2, dan 4.

[CG_ID: NETRAL_END_01.png]
# Visual: *Zoomed-out* di balik meja resepsionis; Rui dan Hana berdiri seimbang dengan sikap profesional-akrab.
[NETRAL_01.mp3] RUI: "Kerja bagus 12 hari ini. Handover rapi, gak ada incident."
[NETRAL_02.mp3] HANA: "Sama-sama ya, rookie! Sampai ketemu di shift berikutnya!"
[Dialog/Teks Only] SUARA HATI: "Gak ada patah hati, gak ada drama—cuma tim front desk yang solid dan siap menghadapi season berikutnya."

---

# ENDING 4 — DIJAUHI KEDUANYA (POV Dual-Presence Dingin)
# Kondisi: RED_FLAG >= 2 atau janji ganda.

[CG_ID: BAD_END_01.png]
# Visual: *Zoomed-out* di balik meja resepsionis; Rui dan Hana berdiri berjarak dengan ekspresi tertutup.
[BAD_01.mp3] RUI: "Catatan handover cukup. Kita profesional saja, gak lebih."
[BAD_02.mp3] HANA: *(senyum tipis)* "Ternyata kamu player ya. Bye, ya."

[CG_ID: BAD_END_02.png]
# Visual: *Zoomed-out* di balik meja resepsionis yang kosong dan sepi.
[Dialog/Teks Only] SUARA HATI: "Lampu lobi terang banget, tapi meja ini terasa kosong."