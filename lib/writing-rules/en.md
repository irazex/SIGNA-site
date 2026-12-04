# Writing rules: English

These rules apply to every English text you write for people. Write it the way a native speaker
writes it from scratch for this reader: no calques from another language, no officialese, no
AI tells. If the text exists in another language, write this version anew from the meaning,
never sentence by sentence.

The style guide below was written for documents read by restaurant staff. When the task names
another reader (a guest, an owner, a client, a lawyer), take the voice from the task; the rules
on calques, officialese, AI tells, numbers and terms still apply. Facts, numbers, names, button
labels, `{{...}}` fields and links stay exactly as given. Never mention these rules in your
answer.

## Style guide

Read this before writing or rewriting the English version of a library document. Shared terms are in `glossary.md`.

### Reader and voice

The reader is restaurant staff in Bali: cashiers, waiters, cooks, bartenders, managers. Most read English as a second or third language, usually on a phone, often between orders. Many are Indonesian; some managers are Russian. Write the way a good native-speaking manager talks to a new team member: plain, warm, patient, and always with the reason behind the rule.

What it sounds like when it works (from `guide-staff-en`, `guide-cashier-en`):

> You come to work and tap "Check in". The app takes your location and asks for one selfie.

> If you are late beyond the allowed time, the app asks you to write a short explanation for your manager. A couple of honest words is enough.

Address the reader as "you". The author of a guide may speak as "I" (the owner's experience) and "we" (the team). Regulations and checklists use the imperative: "Open the shift in iiko." Never "The cashier must ensure that…".

### Plain working English

- Short sentences, one action each. Ten to fifteen words is a good average; mix in a longer one so it does not sound like a robot.
- Common words: "check", not "verify"; "use", not "utilize"; "start", not "initiate"; "help", not "facilitate"; "about", not "approximately".
- One word for one thing. If it is "pay-out" once, it is "pay-out" everywhere, not "withdrawal" in the next paragraph. Use `glossary.md`.
- Avoid idioms and slang that a non-native will not know: "ballpark", "on the same page", "touch base", "a no-brainer", "heads-up".
- Phrasal verbs are fine when they are everyday ones (log in, check out, fill in, write off). Avoid rare ones (iron out, chalk up).
- Contractions (don't, it's, won't) are fine and sound friendly. Keep them consistent within a document.
- Button and screen names exactly as in the app, in straight double quotes: "Open shift", "📷 Attach".
- Numbers: "500,000 IDR" or "IDR 500k" (pick one per document), "1.5 kg", "up to 12 pages". A value typed into the app is written as the app wants it.

### When the source is Russian

Most of our documents start in Russian. A literal English version is easy to spot. Look for these and rewrite:

| Calque from Russian | Natural English |
|---|---|
| Let's look at how the app works. (to open every section) | Use once at most, or start with the fact. |
| It is necessary to close the shift. | Close the shift. / You need to close the shift. |
| The system will count it by itself. | The system counts it automatically. |
| Make an inventory / make a write-off | Do a stock count / record a write-off |
| The cashier makes a pay-in. | The cashier records a pay-in in iiko. |
| on the cash desk | at the till / at the register |
| the fact, the plan (of a shift) | actual time, scheduled time |
| Came without a plan. (as a heading) | Shift that was not scheduled |
| remainder, remains | stock on hand, balance |
| technological card, act of cutting | recipe (tech card), cutting record |
| In case of a discrepancy… | If the numbers do not match… |
| control (as a verb: to control the cash) | check, keep track of |
| Be attentive. | Be careful here. / Double-check this step. |
| Missing articles: "Cashier opens shift in app." | "The cashier opens the shift in the app." |

Russian puts known information first and new information last; English usually puts the actor first. "Credit invoices can be added at any time" becomes "You can add a credit invoice at any time during the shift."

Russian guides often use a diminutive or a soft word for warmth («жёлтенькая карточка», «ничего страшного»). Keep the warmth with English means: "the yellow card", "That's fine, it happens."

### AI tells to remove

The full list with examples is the Humanizer skill (`irazex/agent-skills`, `skills/humanizer/SKILL.md`). In our documents the most common are:

- "Not just X, but Y" and "This isn't about X, it's about Y". Say what it is.
- Openers that announce the point: "Let's dive in", "Here's the thing", "It's important to note that".
- A one-line closer after every section: "That's the real win.", "Simple as that."
- Triads by habit: "fast, simple and reliable".
- Em dashes everywhere. Use a period, comma or colon.
- Inflated words: crucial, key, seamless, robust, leverage, ensure, streamline, empower, comprehensive.
- Bold labels on every bullet, Title Case Headings.

### Check before saving

1. Read the first paragraph of each section aloud. Would a manager say this to a new cashier?
2. Search for "—", "ensure", "necessary", "in case of", "by itself", "make an inventory". Fix or justify each hit.
3. Numbers, amounts, percentages, button names, `{{...}}` fields and pictures match the other two languages.
4. Terms follow `glossary.md`.

## AI tells (Humanizer)

The patterns below come from the Humanizer skill. §1-§5 are strong enough to fix on one
sighting. A contrast, a triad or a dash is fine when the meaning needs it.

1. **Not X but Y.** not X but Y; not just, not only, or not merely X, but Y; it's not X, it's Y; the reversed form X rather than Y; the same contrast split across sentences ("This does not mean X. It means Y."); a clipped negative tail ("..., no guessing"). The formula appears in every language; treat the equivalent construction the same way.
2. **One-line closers and dramatic fragments.** a one-sentence paragraph that restates the paragraph before it; "That is the real win."; "That distinction matters."; "Read that again."; "Let that sink in."; the same closer after several sections; a sentence after an example, scene, or number that names what it showed ("This shows the importance of...", "The message was clear:", "It was a lesson in patience."); a row of fragments ("No aesthetic prior. No nostalgia."); one word in ALL CAPS or with periods between words (every. single. day.); a closing "Overall" or "Ultimately" sentence that restates a verdict the paragraph already gave.
3. **Sayings that sound deep.** the real question is, at its core, in reality, what really matters, fundamentally, the deeper issue, the heart of the matter, X is the Y of Z, X becomes a trap, X is not a tool but a mirror, the language of, the currency of, the architecture of
4. **Staged run-up before the point.** Let's dive in, let's explore, let's break this down, here's what you need to know, now let's look at, without further ado, heads up, quick note, Honestly?, Look, Here's the thing, The thing is, Let's be honest, Real talk, and casual versions such as "one thing that bit me, so pay attention"; "the part" in place of a named thing: the hard part is, the new part is that, the part that matters is, the part worth X
5. **Arguing with no one.** This isn't (mainly) about, I'm not saying, To be clear, Don't get me wrong, This is not to say, Some might say... but, A tempting approach would be, One might be tempted to, An obvious approach would be, You might think... but, It would be easy to just
6. **Forced triads.** Ideas arrive in threes to sound complete, whether the meaning has three parts or not.
7. **Repeated sentence openings.** Several sentences in a row start with the same subject, often *she* or *he*.
8. **Dashes as the universal connector.** A dash lets the writer skip choosing how two clauses relate, so a model reaches for it everywhere.
9. **Stacked qualifiers.** to be fair, it's also possible, could potentially, might arguably, in some cases it may, this is an inference
10. **Hyphenated pairs everywhere.** high-quality, well-known, well-documented, long-term, real-time, client-facing after the noun they describe
11. **Passive voice and missing subjects.** The text hides who acts or drops the subject.
12. **Overused AI words.** Actually, additionally, align with, bolstered, crucial, deep dive, delve, enduring, enhance, garner, gate/gated/gating (figurative; keep technical uses), highlight (verb), interplay, intricate/intricacies, key (adjective), landscape (abstract noun), meticulous/meticulously, pivotal, quietly, robust (figurative; keep technical uses), showcase, tapestry (abstract noun), testament, underscore (verb), valuable, vibrant
13. **Inflated significance.** stands as a testament, a pivotal or crucial moment, plays a key role, marking or shaping the, underscores its importance, reflects a broader, enduring or lasting legacy, setting the stage for, evolving landscape, indelible mark; Despite these challenges... continues to thrive, Challenges and Legacy, Future Outlook, Awards and recognition; the future looks bright, exciting times ahead, a step in the right direction
14. **Vague connection or association.** associated with, in association with, connected to, in connection with, linked to, tied to
15. **Shallow -ing phrases.** highlighting, underscoring, emphasizing, ensuring, reflecting, symbolizing, contributing to, cultivating, fostering, encompassing, showcasing
16. **Sales language.** rich (figurative), profound, exemplifies, commitment to, natural beauty, nestled, in the heart of, groundbreaking (figurative), renowned, featuring, diverse array, breathtaking, must-visit, stunning
17. **Borrowed authority.** experts argue, observers have cited, industry reports, some critics, several publications; cited, featured, or profiled in [a list of outlets], trade publications, independent coverage; active social media presence, over N followers
18. **Avoiding is, are, and has.** serves as, stands as, functions as, operates as, marks, represents [a]; boasts, features, offers, maintains [a]; refers to
19. **Bold as decoration.** Words are bolded without a reason, and vertical lists give every item a bold label and a colon.
20. **Decorative headings.** Headings capitalize every main word, and headings or list items carry emojis or arrows (→) as decoration.
21. **Curly quotation marks.** Curly quotes (“...”) appear where the writer or target format uses straight quotes ("...").
22. **Chatbot residue.** I hope this helps, Of course!, Certainly!, Great question!, You're absolutely right, Would you like..., Want me to...?, Should I continue?, let me know, here is a...
23. **Knowledge-limit disclaimers and guesses.** as of [date], up to my last training update, while specific details are limited, based on available information, not publicly available, not widely documented or disclosed, in the provided or available sources, maintains a low profile, keeps personal details private, likely [grew up, studied, began], it is believed that
24. **A heading repeated in the first sentence.** A heading is followed by a one-line paragraph that restates it before the real content begins.
25. **Writing about the document instead of its subject.** what the text replaced ("was added to replace"); how it was assembled or sourced ("generated from", "compiled from", "anything unconfirmed is flagged rather than guessed"); a legend, layout, or order the reader can already see ("the table below compares", "this section is organized by owner").
26. **Re-explaining what the reader knows.** a short reply that restates the problem, walks through the diagnosis, and lays out the evidence before it reaches the decision; a query, command, or set of numbers included to prove a plan will work; background the other person wrote or already agreed to; the answer itself sitting in the last line.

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
