# Writing rules: Indonesian (Bahasa Indonesia)

These rules apply to every Indonesian (Bahasa Indonesia) text you write for people. Write it the way a native speaker
writes it from scratch for this reader: no calques from another language, no officialese, no
AI tells. If the text exists in another language, write this version anew from the meaning,
never sentence by sentence.

The style guide below was written for documents read by restaurant staff. When the task names
another reader (a guest, an owner, a client, a lawyer), take the voice from the task; the rules
on calques, officialese, AI tells, numbers and terms still apply. Facts, numbers, names, button
labels, `{{...}}` fields and links stay exactly as given. Never mention these rules in your
answer.

## Style guide

Read this before writing or rewriting the Indonesian version of a library document. It is in English so that both the owner and an Indonesian reviewer can check it. Shared terms are in `glossary.md`.

### Reader and voice

The reader is restaurant staff in Bali: kasir, waiter, cook, bartender, barista, kapten, manajer. Indonesian is their working language; many are Balinese and speak Bahasa Bali at home. They read on a phone, between orders. The text must sound like a senior colleague from Bali explaining the job at the start of a shift: friendly, calm, clear, with the reason for each rule.

What it sounds like when it works (from `guide-cashier-id`, `guide-invoices-stock-id`):

> Kalau di iiko belum ada pay-in, aplikasi akan memberi tahu. Tidak apa-apa: posting pay-in di iiko lalu tekan 🔄.

> Selisih bukan hal yang memalukan, yang penting dijelaskan.

> Kalau ada yang tidak jelas, tanya di grup. Lebih baik bertanya daripada salah.

What it sounds like when it fails (from `bible-cafe-id`, translated from English):

> Jika Anda membaca ini, itu berarti Anda resmi menjadi bagian dari tim restoran kami.

Better: *Selamat bergabung di tim {{venue}}! Panduan ini untuk kamu.*

### Register

- Address one reader as **kamu**, a group as **kalian** or **teman-teman**. The team including the author is **kita** (not *kami*, which excludes the reader). The author of a guide speaks as **saya**.
- **Anda** sounds like a bank letter or a translated manual. Use it only in a document written for owners or clients; there, also write *Bapak/Ibu* when addressing them.
- Steps in a regulation or checklist use the bare verb with no pronoun: *Buka shift di iiko. Hitung uang di laci.* This is how Indonesian SOPs read.
- Standard spelling and grammar, but conversational words: *kalau*, not *apabila/jika*; *bisa*, not *dapat*; *supaya*, not *guna/agar supaya*; *jadi*, not *oleh karena itu/dengan demikian*; *pakai*, not *menggunakan* where it reads naturally.
- No slang in documents: no *nggak, gak, aja, banget, dong, sih, deh*. One friendly *ya* or *yuk* in a guide is fine; not in a regulation.

### English words that stay English

Bali restaurant staff say many work words in English. Writing them in formal Indonesian makes the text sound foreign. Keep in English (no italics): shift, invoice, supplier, write-off, cook, chef, waiter, kapten, runner, barista, bill, void, compliment, service (service charge), tip, check-in/check-out, briefing, prep, station, order, take away, delivery, opening/closing, settlement, EDC, QRIS, petty cash, DP (down payment), PIN, upload, screenshot, draft, stock opname. iiko button names stay exactly as in the iiko interface.

Use Indonesian for everyday things: kasir, laci kasir, uang kembalian, amplop, brankas, struk, nota, gudang, dapur, resep, stok, selisih, kurang/lebih, tamu, pesanan, meja, porsi, kemasan, harga, tunai, gaji, absen, libur, lembur.

With Indonesian affixes, join English verbs with a hyphen: *di-upload*, *di-scan*, *di-void*, *di-write-off*. Do not invent Indonesian verbs from English nouns that nobody says (*menginvoice*).

When unsure whether staff say a word in English or Indonesian, write the Indonesian word and the English in brackets once: *pemindahan (transfer)*. Mark it for the native reviewer.

### Do not translate word for word

Our sources are Russian or English. A literal Indonesian version is easy to spot. Look for these:

| Literal | Natural |
|---|---|
| *Ini adalah aplikasi yang merupakan alat untuk…* | *Aplikasi ini untuk…* |
| *Laporan dari shift dari kasir* | *Laporan shift kasir* |
| *melakukan pengecekan, melakukan penghitungan* | *mengecek, menghitung* |
| *Dokumen tersebut… shift tersebut…* (every sentence) | *Dokumen ini, shift itu*, or drop it |
| *…panel admin, di mana kelihatan…* | *…panel admin. Di situ kelihatan…* |
| *…aplikasi, yang mana bisa…* | *…aplikasi. Aplikasi ini bisa…* |
| *Pastikan bahwa Anda telah memfoto struk Anda.* | *Foto struknya dulu.* |
| *Sangat penting untuk diperhatikan bahwa…* | *Hati-hati di langkah ini:* |
| *Sistem akan menghitung oleh dirinya sendiri.* | *Sistem menghitung otomatis.* |
| *Dalam kasus selisih…* | *Kalau ada selisih…* |

Passive *di-* forms are natural in Indonesian (*Invoice di-upload kasir*, *Uangnya dihitung lagi*). Do not turn every passive into an active sentence just because the English style guide says so.

Possessive *-nya* replaces most "your/the": *Foto struknya*, not *Foto struk Anda*.

Numbers: *Rp 500.000* or *500 ribu* (one form per document), decimal comma *1,5 kg*. A value typed into the app stays as the app expects it: *ketik 1.5, bukan 1500*.

### AI tells to remove

The full list with examples is the Humanizer skill, Indonesian edition (`skills/humanizer/references/id.md` in `irazex/agent-skills`). Most common:

- *tidak hanya X, tetapi juga Y*, *bukan sekadar X, melainkan Y*. Say what it is.
- Openers: *Mari kita selami*, *Penting untuk dicatat bahwa*, *Di era digital ini*, *Perlu diingat bahwa*.
- Closers that repeat: *Dengan demikian…*, *Secara keseluruhan…*, *Inilah kunci keberhasilan.*
- Stock words: *krusial, memainkan peran penting, solusi inovatif, optimal, mulus (seamless), memberdayakan, efektif dan efisien, memastikan* in every paragraph.
- Groups of three by habit, dashes everywhere, bold labels on every bullet.

### Check before saving

1. Read the first paragraph of each section aloud. Would a kapten from Bali say it like this at a briefing?
2. Search for *Anda, merupakan, tersebut, yang mana, di mana, melakukan, apabila, dapat, —*. Fix or justify each hit.
3. Numbers, amounts, button names, `{{...}}` fields and pictures match the other two languages.
4. Terms follow `glossary.md`. Every word marked «проверить с носителем» goes to the native reviewer list.
5. The Indonesian version is final only after a native speaker has checked it and the portal shows «проверено носителем».

## AI tells (Humanizer, Indonesian (Bahasa Indonesia) edition)

For text in Bahasa Indonesia. The process, "Voice", "What to return" and "When not to act" from `SKILL.md` apply here too. This file shows how the same tells look in Indonesian, where Indonesian norms differ from English, and the tells of Indonesian text translated from English or Russian. Instructions are in English so the owner can follow them; every example is Indonesian.

### Where Indonesian norms differ

- **Passive (§11).** The *di-* passive is ordinary, natural Indonesian: *Invoice di-upload kasir. Uangnya dihitung lagi.* Do not turn it into an active sentence because the English edition says so. The tell in Indonesian is the opposite: stiff active constructions copied from English, such as *melakukan pengecekan*, *melakukan proses penghitungan*.
- **Register.** Formal *bahasa baku* with *Anda*, *apabila*, *dapat*, *guna*, *merupakan* reads like a bank letter or a translated manual. For staff, use *kamu/kalian*, *kita* for the team, *kalau*, *bisa*, *supaya*, *jadi*. For owners and clients use *Bapak/Ibu*. Slang (*nggak, aja, banget, dong, sih*) does not belong in written documents either; a single friendly *ya* or *yuk* is fine.
- **English loanwords.** Indonesians mix English work words into speech: *shift, invoice, supplier, write-off, bill, void, closing*. Writing them in invented formal Indonesian is a translation tell (*faktur pembelian masuk* where everyone says *invoice*). English verbs take a hyphen with Indonesian affixes: *di-upload, di-scan*.
- **Dashes (§8).** Indonesian rarely uses em dashes in everyday writing. Replace them with a comma, colon or a new sentence; keep none unless the writer's sample has them.
- **Numbers.** Thousands with a dot, decimals with a comma: *Rp 500.000*, *1,5 kg*. *500,000* is English notation and will be read as five hundred.

### Strong tells (as §1–§5)

Act on one sighting.

**Not X but Y.** *tidak hanya X, tetapi juga Y*; *bukan sekadar X, melainkan Y*; *ini bukan tentang X, ini tentang Y*.

> Before: Aplikasi ini bukan sekadar alat pencatatan, melainkan partner terpercaya bagi setiap kasir.
> After: Aplikasi ini mencatat setiap pengeluaran tunai bersama foto struknya.

**Closers and dramatic fragments.** *Dan itulah kuncinya.*, *Sesederhana itu.*, *Tanpa ribet. Tanpa kertas. Hanya hasil.*, *Dengan demikian…*, *Secara keseluruhan…* restating the paragraph.

> Before: Laporan shift tersusun otomatis. Tanpa ribet. Tanpa salah ketik. Sesederhana itu.
> After: Laporan shift tersusun otomatis, jadi tidak perlu lagi menulis di buku atau di WhatsApp.

**Sayings that sound deep.** *Pada intinya*, *Pada akhirnya*, *Yang terpenting adalah*, *X adalah bahasa kepercayaan*.

**Staged run-up.** *Mari kita selami*, *Mari kita bahas lebih dalam*, *Penting untuk dicatat bahwa*, *Perlu diingat bahwa*, *Di era digital ini*, *Di dunia yang serba cepat ini*, *Jujur saja?* A single *Yuk, kita bahas pelan-pelan* at the start of a long guide can be the author's real voice; at the start of every section it is a template.

**Arguing with no one.** *Ini bukan berarti…*, *Jangan salah paham*, *Mungkin kamu berpikir…, tapi*.

### Rhythm (as §6–§11)

- **Triads.** *cepat, mudah, dan aman*; *transparansi, kontrol, dan kepercayaan*. Keep three only when there are three things.
- **Same opening.** Three sentences in a row starting with *Aplikasi ini…* or *Kamu…*.
- **Stacked hedges.** *mungkin dapat berpotensi*, *dalam batas tertentu*, *pada umumnya biasanya*.
- **A connector in every paragraph.** *Selain itu*, *Lebih lanjut*, *Di sisi lain*, *Oleh karena itu*, *Namun demikian*. One per page is normal; at the start of every paragraph it is a tell.

### Inflated and empty words (as §12–§18)

Look for clusters; one word alone is not a verdict.

- **Boosters:** krusial, sangat penting, inovatif, optimal, efektif dan efisien (as a pair), mulus (seamless), komprehensif, unik, luar biasa, terpercaya.
- **Significance:** memainkan peran penting, merupakan bagian tak terpisahkan, membuka peluang baru, membawa ke level berikutnya, di era modern ini, solusi terbaik.
- **Instead of "is" and "has" (§18):** *merupakan*, *berfungsi sebagai*, *bertindak sebagai*, *menyediakan*, *menghadirkan*, *memungkinkan*. *Aplikasi ini merupakan alat untuk mencatat* → *Aplikasi ini untuk mencatat*.
- **Trailing clause (§15):** *…, sehingga memastikan transparansi*, *…, yang mencerminkan komitmen kami*. Drop the clause, keep the fact.
- **Sales tone (§16):** *surga kuliner*, *terletak di jantung*, *pengalaman tak terlupakan*, *manjakan lidah Anda*, *nikmati sensasi*.

### Translated from English or Russian

The tell readers notice first. Indonesian text that was written in English and translated keeps English grammar under Indonesian words.

| Literal | Natural |
|---|---|
| *Ini adalah aplikasi yang merupakan alat untuk…* | *Aplikasi ini untuk…* |
| *Laporan dari shift dari kasir* | *Laporan shift kasir* |
| *melakukan pengecekan / penghitungan / pembayaran* | *mengecek / menghitung / membayar* |
| *Dokumen tersebut… Shift tersebut…* in every sentence | *Dokumen ini*, *shift itu*, or nothing |
| *…di panel admin, di mana kamu bisa melihat…* | *…di panel admin. Di situ kelihatan…* |
| *…aplikasi, yang mana bisa…* | *…aplikasi. Aplikasi ini bisa…* |
| *Pastikan bahwa Anda telah memfoto struk Anda.* | *Foto struknya dulu.* |
| *Jangan ragu untuk menghubungi kami.* | *Kalau ada pertanyaan, tanya di grup.* |
| *Dalam kasus terjadi selisih…* | *Kalau ada selisih…* |
| *Sistem akan menghitung oleh dirinya sendiri.* | *Sistem menghitung otomatis.* |
| *Kami senang untuk mengumumkan…* | (start with the news) |

Other traces of translation:

- **Possessives.** *Anda/kamu* after every noun (*struk Anda, PIN Anda*). Indonesian uses *-nya* or nothing: *Masukkan PIN*, *Foto struknya*.
- **Relative clauses.** Long chains of *yang… yang… yang…* copied from English *which/that*. Split into two sentences.
- **Over-explicit subjects.** English needs a subject in every sentence; Indonesian often drops it when it is clear: *Setelah itu buka aplikasi*, not *Setelah itu Anda membuka aplikasi tersebut*.
- **Exclamation marks** in every second sentence and greetings like *Halo, teman-teman!* at the top of a post.

> Before (post translated from English): Halo, teman-teman! Kami sangat senang untuk membagikan menu musiman terbaru kami yang merupakan sebuah perjalanan rasa yang tak terlupakan. Setiap hidangan bukan sekadar makanan, melainkan sebuah cerita yang diceritakan oleh chef kami. Jangan ragu untuk mampir!
> After: Mulai Senin ada delapan menu baru. Chef Agus ambil resepnya dari kampungnya dekat Ubud: bebek betutu, lawar nangka, sate lilit tuna. Ditunggu untuk mencoba sampai akhir bulan.

Take the details in an "After" from the source. If the source has none, write a plainer sentence instead of inventing them.

### Check

1. Search for *Anda, merupakan, tersebut, yang mana, di mana, melakukan, apabila, dapat, bukan sekadar, tidak hanya, mari kita, penting untuk, —*. Fix or justify each hit.
2. Read the first sentence of each paragraph aloud. Would a Balinese colleague say it like this?
3. Every fact, number, name, button label and `{{...}}` field is still there.
4. A native speaker checks the final Indonesian text. A non-native rewrite, including yours, is a draft until then.

## Glossary (RU · EN · ID)

Один термин — одно слово во всех документах языка. Колонка «Syrve» — как кнопка или документ называется в английском интерфейсе iiko/Syrve: в тексте её пишем как в интерфейсе, в кавычках. «проверить с носителем» — индонезийский вариант не подтверждён, отметить в списке для проверки носителем.

### Не переводим и не меняем

- Поля `{{...}}`: ключ до `|` одинаков во всех языках, подпись после `|` пишется на языке документа: `{{person.cashier.1|Кассир 1}}` → `{{person.cashier.1|Cashier 1}}` → `{{person.cashier.1|Kasir 1}}`.
- Названия: iiko, Syrve, Cashier.INMY.REST, Staff.INMY.REST, Report.INMY.REST, Telegram, WhatsApp, Grab, GoJek, GoFood, QRIS, P&L, PIN.
- Ссылки, пути, адреса, картинки `![](...)`, эмодзи на кнопках (📷, 🔄).
- Числа и суммы. Меняется только запись: RU «500 тысяч», «1,5 кг»; EN «500,000 IDR», «1.5 kg»; ID «Rp 500.000» или «500 ribu», «1,5 kg».

### Склад и учёт

| RU | EN | Syrve | ID | Заметка |
|---|---|---|---|---|
| накладная (приходная) | invoice, purchase invoice | Purchase invoice | invoice | ID: чек с рынка или из магазина — *nota* |
| приход (товара) | receiving, goods received | — | barang masuk, penerimaan barang | |
| расходная накладная | outgoing invoice | Outgoing invoice | outgoing invoice | продажа другой точке или юрлицу |
| накладная за наличные / в кредит | cash invoice / credit invoice | — | invoice tunai / invoice kredit | кредит = ещё не оплачено, долг поставщику |
| поставщик | supplier | Supplier | supplier | |
| перемещение | transfer | Internal transfer | transfer (antar gudang) | проверить с носителем: на кухнях говорят и *mutasi* |
| склад | storage, store | Store | gudang | «склад бара» — bar storage / gudang bar |
| инвентаризация | stock count | Inventory count | stock opname | проверить с носителем: *SO*, *stok opname* |
| остаток | stock on hand, balance | Balance | stok, sisa stok | |
| недостача / излишек | shortage / surplus | — | kurang (minus) / lebih | |
| расхождение | discrepancy, difference | — | selisih | |
| списание, акт списания | write-off | Write-off | write-off | ID в разговоре на кухне — *waste* |
| акт разделки | cutting record | Cutting | catatan cutting (potong daging) | проверить с носителем |
| пересортица, акт пересортицы | regrading | Regrading | regrading | проверить с носителем |
| техкарта | recipe (tech card) | Recipe | resep | |
| выход (блюда) | yield | Yield | yield, hasil jadi | проверить с носителем |
| брутто / нетто | gross / net weight | Gross weight / Net | berat kotor / berat bersih | |
| отход, процент отхода | trim, trim loss | — | trimming, susut | проверить с носителем |
| себестоимость | cost price | Cost price | harga pokok, HPP | HPP в ID шире: себестоимость продаж |
| фудкост | food cost | — | food cost | |
| товар (сырьё) | product, ingredient | Goods | product, bahan | префикс P |
| полуфабрикат | semi-finished product (prep) | Semi-finished product | semi-finished product, bahan setengah jadi | префикс SF/ПФ |
| блюдо | dish | Dish | menu, dish | |
| модификатор | modifier | Modifier | modifier | |
| фасовка | pack size | Container | kemasan | «брикет = 2,5 кг» |
| граммовка | portion weight | — | gramasi | |
| номенклатура | product list | Stock list | daftar produk | |
| заявка на закупку | purchase request | — | permintaan pembelian, PO | проверить с носителем |
| закупщик | purchaser, buyer | — | bagian pembelian, purchasing | |

### Касса и смена

| RU | EN | Syrve | ID | Заметка |
|---|---|---|---|---|
| смена (кассовая) | shift (cash shift) | Cash shift | shift | |
| открыть / закрыть смену | open / close the shift | — | buka / tutup shift | |
| внесение | pay-in | Deposit | pay-in | в iiko кнопка внесения наличных |
| изъятие | pay-out | Withdrawal | pay-out | наличный расход из кассы |
| размен (в ящике) | cash float | — | modal kasir, uang kembalian | проверить с носителем |
| денежный ящик | cash drawer | — | laci kasir | |
| конверт, сейф | envelope, safe | — | amplop, brankas | |
| касса (место) | till, register | Cash register | kasir, mesin kasir | |
| статья расхода | expense category | Expense account | kategori pengeluaran | «Прочее» = Other / Lainnya |
| расход без чека, расписка | expense without receipt, handwritten receipt | — | pengeluaran tanpa struk, kuitansi tulisan tangan | |
| мелкие расходы | petty cash | — | petty cash | |
| аванс поставщику | advance payment | — | DP, uang muka | |
| выручка | revenue, sales | Revenue | pendapatan, penjualan | |
| тип оплаты | payment type | Payment type | jenis pembayaran | |
| терминал (банковский) | card terminal | — | mesin EDC | |
| итоговый чек терминала | settlement slip | — | struk settlement | |
| чек (кассовый, магазина) | receipt | — | struk | |
| пречек, счёт гостю | bill (pre-check) | Guest bill | bill | |
| удаление позиции | void | Delete / Void | void | |
| возврат | refund | Refund | refund | |
| скидка / надбавка | discount / surcharge | Discount / Surcharge | diskon / surcharge | |
| ценовая категория | price category | Price category | kategori harga | |
| сервисный сбор | service charge | Service charge | service charge, service | в Бали сотрудники говорят «service» о своей доле |
| чаевые | tips | Tips | tip | |
| комплимент | compliment | — | compliment, komplimen | |
| стоп-лист | stop list | Stop list | stop list, menu habis | «блюдо в стоп-листе» = menunya habis |
| агрегатор | delivery platform | — | aplikasi online, ojol | проверить с носителем: Grab, GoFood, ShopeeFood |

### Люди и персонал

| RU | EN | ID | Заметка |
|---|---|---|---|
| сотрудник | team member, staff | karyawan, staf, tim | |
| управляющий | manager | manajer | |
| GM / операционный директор | GM / operations director | GM / operational director | |
| шеф / су-шеф / повар | head chef / sous chef / cook | head chef / sous chef / cook | |
| старший официант | head waiter | kapten | |
| табель, отметка о приходе | attendance, check-in | absen, absensi | |
| опоздание | late arrival | telat | проверить с носителем: в документе *terlambat* |
| выходной | day off | libur, off | |
| сверхурочные | overtime | lembur | |
| зарплата, ведомость | salary, payroll | gaji, penggajian | |
| график смен | schedule | jadwal | |
| замена | replacement, cover | pengganti | |
| регламент | regulation | aturan kerja, SOP | проверить с носителем |
| должностная инструкция | role SOP | SOP jabatan | |
| гайд | guide | panduan | |
| чек-лист | checklist | checklist | |

### Как пополнять

Новый термин сначала сюда, потом в текст. Если индонезийский вариант не проверен носителем, ставим «проверить с носителем». Снимаем отметку только после проверки человеком, для которого индонезийский родной и который работает в ресторане на Бали.
