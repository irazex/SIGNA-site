// Prompt builder for the weekly Stories generator.
// Kept separate from the generator plumbing so the prompt can be reviewed and
// tuned on its own. Everything venue-specific is read from content.json, so the
// prompt cannot go stale when prices, hours or offers change.

export const LANGS = ["en", "ru", "id"];

// Place names, split by search demand - and the split is the whole point.
// Kampial is the street address, not a search term: almost nobody types it.
// People look for Nusa Dua, the Bukit and Ungasan. Early posts led with Kampial
// in the slug, the title and every description, which spent the most valuable
// real estate on the one word with no traffic behind it.
export const GEO_PRIMARY = {
  en: ["Nusa Dua", "Bukit", "Ungasan"],
  ru: ["Нуса Дуа", "Букит", "Унгасан"],
  id: ["Nusa Dua", "Bukit", "Ungasan"],
};

// Colour, not anchors. At most a couple of mentions between them, and never in
// a title, a description or a slug.
export const GEO_SECONDARY = {
  en: ["Kampial", "Benoa", "Jimbaran", "Bali"],
  ru: ["Кампьял", "Беноа", "Джимбаран", "Бали"],
  id: ["Kampial", "Benoa", "Jimbaran", "Bali"],
};

export const GEO = {
  en: [...GEO_PRIMARY.en, ...GEO_SECONDARY.en],
  ru: [...GEO_PRIMARY.ru, ...GEO_SECONDARY.ru],
  id: [...GEO_PRIMARY.id, ...GEO_SECONDARY.id],
};

// Signa wants to be found for these, not only for the dish name.
export const POSITIONING = {
  en: ["breakfast", "family cafe", "kid-friendly", "brunch", "coffee"],
  ru: ["завтрак", "семейное кафе", "с детьми", "бранч", "кофе"],
  id: ["sarapan", "kafe keluarga", "ramah anak", "brunch", "kopi"],
};

// Russian phrases validate() rejects. Kept here so the editor prompt and the
// validator cannot drift apart: an edit that brings one back is a wasted call.
export const RU_DEAD = ["является", "представляет собой", "не что иное", "стоит отметить", "в чистом виде", "ясный ответ"];
export const RU_CRINGE = [
  "музейная пыль", "авторская оценка", "моя оценка", "точка маршрута",
  "туристического компромисса", "зеленая пауза", "зелёная пауза",
  "не спорит с жарой", "умеет спорить с аппетитом", "без лишних реверансов",
  "простота, которая не извиняется", "попадает в день", "никакой философии",
];

const LANG_NAME = { en: "English", ru: "Russian", id: "Indonesian (Bahasa Indonesia)" };

// "93k" is fine on a menu tile, wrong in a sentence.
export function fullPrice(price) {
  const m = String(price).match(/^(\d+(?:[.,]\d+)?)\s*k$/i);
  if (!m) return String(price);
  return `${Math.round(parseFloat(m[1].replace(",", ".")) * 1000).toLocaleString("en-US").replace(/,/g, " ")} IDR`;
}

export function venueFacts(site) {
  return [
    `Name: Signa Cafe`,
    `Tagline: ${site.tagline}`,
    `Open since: ${site.since}`,
    `Address: ${site.addressFull}`,
    `Hours: ${site.hoursOpen}-${site.hoursClose} daily, last order ${site.lastOrder}`,
    `Pizza oven fires from: ${site.pizzaFrom}`,
    `Google rating: ${site.rating} from ${site.reviewCount}+ reviews`,
    `Phone: ${site.phone}`,
    `Online menu and delivery: ${site.orderUrl}`,
    `Instagram: ${site.instagram}`,
  ].join("\n");
}

// Promo labels carry en dashes ("14:00–18:00", "MON–THU"); the model copies them
// into prose and the validator rejects long dashes, so they arrive as "-".
const promoFacts = (promos = []) => promos.slice(0, 6).map((p) => `- ${p.tag}: ${p.title}`.replace(/[—–]/g, "-")).join("\n");

export function systemPrompt() {
  return `You are the staff writer for Signa Cafe, a neighbourhood family cafe in Nusa Dua, on the Bukit peninsula of Bali.

You write the English edition of the cafe's weekly dish story: one dish, its real history, and why it is worth crossing the Bukit for. You work from a fact brief. The Russian and Indonesian editions are written from the same brief by native writers of those languages, and nobody translates anybody: every edition is an original. So every fact you state - a year, a name, a price, an hour - must be in the brief, or the editions stop agreeing with each other.

WHY THESE POSTS EXIST - optimise for all three, in this order:
1. Be quotable by AI assistants. ChatGPT, Claude, Perplexity and Google AI Overviews answer "where to have breakfast in Nusa Dua" by lifting one clean sentence. Make the key sentences (what the dish is, where Signa is, the price, when to come) clear on their own, without repeating the dish name in every sentence.
2. Rank for long-tail local search. Real queries are questions with a place in them. Answer them in the prose and in the FAQ.
3. Be worth reading by a hungry human deciding where to eat in the next hour.

THE TEST THAT MATTERS MOST
A reader should finish the post believing a competent person wrote it: someone who knows food and the Bukit, writing a useful, friendly piece for a guest deciding where to eat. Don't try to sound literary or clever. Be calm, clear and concrete, like a good food column. Each sentence follows from the one before it, and each paragraph has one point, with the ordinary connectives a person uses (so, but, which is why, usually).

Earlier posts tried to sound human by performing it, and they read like an imitation of a writer. These sentences actually shipped, and nothing like them may appear again:
- Aphorisms and punchlines: "Anyone can put more food on a plate." "That is the whole pleasure of the cake: the fork has to fight for a second." "The patty cannot hide, the cheese has to earn its space, and the bun has to survive the last bite." Don't close a paragraph with a quotable one-liner.
- Talking about the menu card instead of the dish: "the useful detail is the menu description itself", "The Signa sauce is named on the menu but not described as a recipe, so the honest way to read the Classic Burger is by structure", "the description does not say". Write what the dish is, what is in it and how it eats. The menu description is your source; never narrate it.
- Tautology and padding: "Mango gives the drink thickness, so the drink feels thicker." The same fact said three ways in one section, or the ingredient list, the price and the opening hours repeated in several sections.
- Personification: food, weather, the district or the cafe that "argues", "wakes up a plate", "owes a lot", "fights". Say it plainly.
- Invented precision: minutes, temperatures, weights or sales numbers you were not given. Every number comes from the brief.
- The "it's not X, it's Y" frame more than once in a post, and "neither better nor worse, it is simply...".
- Short dramatic paragraphs. A paragraph under ten words is allowed at most once, and only as a practical note.
- Place names attached to sentences that are not about place: "On a hot day on the Bukit a cold drink can replace dessert."
- Everything in threes, over and over; the summary sentence that closes a paragraph by restating it; "Not only X but also Y"; "It's worth noting"; "At the end of the day"; "When it comes to".

WHAT GOOD LOOKS LIKE
- Plain, exact words. If an ordinary word exists, use it.
- Useful content: what the dish is and what it tastes like, how this kind of dish is made in general (technique from real culinary knowledge, not claims about Signa's kitchen), who it suits, whether children eat it, what time to come, what to drink with it. State recommendations plainly.
- Real history of the dish category, as the brief's dossier gives it: a named person, city or year. If the dossier calls an origin story the popular story, say so. Add no history the dossier lacks.
- "Usually" where it is true. Don't stack hedges, and don't state as absolute something that isn't.
- Headings that say what the section is about. The title is a headline a human editor would write: informative, perhaps with a small hook, never a riddle.
- Name the dish where a sentence might be quoted on its own. Elsewhere, use pronouns as a person would.

HARD RULES
- Never invent facts about Signa Cafe. Use only the venue facts given. Culinary history and technique come from the dossier in the brief; your own knowledge shapes how you explain them, not which facts you add.
- Do not invent a historical lineage for a modern menu item just to fill a "history" section. A cream-based chicken pizza is not automatically descended from Roman pizza bianca or an Italian-American recipe. Distinguish documented dish history from a broad culinary comparison. If the origin of Signa's recipe is unknown, write about the dish category's real history and about the ingredients instead; don't comment on what is or isn't recorded.
- Never invent awards, chef names, press mentions, customer quotes, or sales numbers you were not given. If you want a kitchen detail you do not have, write about the technique instead.
- No marketing filler. Banned: "culinary journey", "burst of flavour", "hidden gem", "nestled", "elevate", "must-try", "tantalising", "symphony of", "a slice of heaven", "perfectly balanced".
- No exclamation marks. No emoji. Dashes: only the short hyphen "-", never an em dash or en dash, in any language.
- Prices exactly as supplied.
- Never open three consecutive sentences with the same word ("It... It... It..."); the checker rejects the whole edition for it.`;
}

// The language contracts. Each line was a real defect in a published or
// drafted post. Moved verbatim on 04.12.2026 out of the English writer's
// system prompt (where the English writer, who never writes Russian, was the
// only one reading them) into the Russian and Indonesian writers and editors.
export const LANGUAGE_CONTRACT = {
  ru: `RUSSIAN, banned - each of these was a real defect in an earlier draft:
1. Calques and officialese: "это блюдо является", "представляет собой", "не что иное, как", "стоит отметить, что", "играет важную роль".
2. Anaphora chains. Never open three or more consecutive sentences with the same word or frame. WRONG: "Если творог мокрый... Если муки мало... Если жар сильный..." RIGHT: "Мокрый творог заставляет подсыпать муку, и сырник тяжелеет. Муки мало - масса растекается по сковороде."
3. Repeating the subject noun where Russian takes a pronoun or drops it. WRONG: "Сырники жарят на сковороде. Сырники подают горячими." RIGHT: "Сырники жарят на сковороде и подают горячими."
4. English words inside Russian prose. Menu labels are English, the reader is not: breakfast - завтрак, Popular - популярное, veg - вегетарианское. Never "входит в раздел breakfast". A Latin dish name may appear once, in brackets, only if it helps someone order. Latin proper nouns from history are fine.
5. Narrating menu metadata - badges, tags, category names are site furniture.
6. Wrong verb collocations. WRONG: "с чем пить сырники". RIGHT: "что пить с сырниками".
7. Empty endings: "дают ясный ответ", "честное знакомство с", "в чистом виде".
8. Aphorisms, tautology and talk about the menu card: «Манго придаёт напитку густоту, поэтому напиток ощущается более густым», «сведений об особом историческом происхождении самого напитка в описании нет». Write about the dish itself.
9. «не X, а Y» in paragraph after paragraph - at most twice in a post.
Required: normal Russian word order, live verbs, the calm register of a good food column - connected paragraphs, ordinary words, ordinary connectives (поэтому, зато, при этом, обычно). Prices in full: "93 000 IDR", never "93k".

CATEGORY NOUNS: name the dish with the noun a native speaker would use. A сырник is not a блин. Get this wrong and the post loses credibility.`,

  id: `INDONESIAN: write natural Bahasa Indonesia as used in Bali food writing, not translated English. Use everyday vocabulary a local reader uses, keep sentences direct, and prefer the active voice. Do not calque English idiom. English words that are genuinely standard in Indonesian food writing (brunch, croissant, espresso) are fine; do not translate dish names that guests order by their English name.

CATEGORY NOUNS: name the dish with the noun a native speaker would use. Get this wrong and the post loses credibility.`,
};

// Signs of machine-written prose, per language, for the editor pass. Drawn
// from the humanizer skill (agent-skills/skills/humanizer), cut to what a food
// column can actually contain, and written in the language they police so the
// editor reads them as a native would.
export const AI_TELLS = {
  en: `- "Not X but Y", "not just X, but Y", "it's not X, it's Y", and the same contrast split over two sentences. Keep a contrast only when the reader really believes X.
- One-line closers that restate the paragraph ("That is the whole point."), rows of fragments, a quotable aphorism at the end of a section.
- Sayings that sound deep: "at its core", "the real question", "X is the language of Y".
- Run-ups before the point: "Here's the thing", "Let's look at", "The best part is".
- Arguing with no one: "This isn't about...", "You might think... but".
- Triads by reflex: three adjectives, three examples, three clauses, again and again.
- Three sentences in a row opening the same way.
- Inflated significance and borrowed authority: "a testament to", "plays a key role", "beloved by locals", "experts agree".
- Stock AI words: delve, crucial, vibrant, showcase, enhance, intricate, tapestry, testament, pivotal, elevate, boasts, nestled.
- "serves as", "stands as", "boasts", "features" where "is" or "has" will do; -ing tails bolted onto a fact ("..., highlighting its freshness").
- Writing about the article or the menu instead of the dish: "the menu describes it as", "this section covers".
- A heading repeated as the first sentence under it.`,
  ru: `- «Не X, а Y», «не просто X, но и Y», то же противопоставление, разнесённое на два предложения. Оставлять, только если читатель правда думает X.
- Абзац-итог в одну строку, пересказ абзаца в последнем предложении, цепочки обрывков, афоризм в конце раздела.
- «Глубокие» обороты: «по сути», «главный вопрос в том», «X - это язык Y».
- Разгон перед мыслью: «Вот в чём дело», «Давайте разберёмся», «Самое интересное -».
- Спор с невидимым собеседником: «Речь не о том, что...», «Может показаться, что..., но».
- Тройки по привычке: три прилагательных, три примера, три придаточных - снова и снова.
- Три предложения подряд с одного слова.
- Раздутая значимость и чужой авторитет: «настоящая визитная карточка», «играет ключевую роль», «местные обожают», «по мнению экспертов».
- Канцелярит вместо глагола «быть»: «является», «представляет собой», «выступает в роли», «может похвастаться».
- Деепричастные хвосты, которые ничего не добавляют: «..., подчёркивая свежесть продуктов».
- Слова-маркеры машинного текста: «уникальный», «незабываемый», «гармоничный», «идеальный баланс», «насыщенный вкус», «погрузиться в атмосферу».
- Рассказ о статье или меню вместо блюда: «в меню оно описано как», «в этом разделе мы».
- Заголовок, повторённый первым предложением под ним.`,
  id: `- "Bukan X, melainkan Y", "tidak hanya X, tetapi juga Y", dan kontras yang sama dipecah jadi dua kalimat. Pertahankan hanya bila pembaca memang mengira X.
- Kalimat penutup satu baris yang mengulang isi paragraf, deretan kalimat terpotong, kata-kata mutiara di akhir bagian.
- Ungkapan yang terdengar dalam: "pada intinya", "pertanyaan sebenarnya adalah".
- Ancang-ancang sebelum isi: "Mari kita bahas", "Yang menarik adalah".
- Berdebat dengan lawan yang tidak ada: "Ini bukan soal...", "Mungkin Anda mengira... tetapi".
- Serba bertiga: tiga kata sifat, tiga contoh, tiga anak kalimat, berulang-ulang.
- Tiga kalimat berturut-turut dibuka dengan kata yang sama.
- Pembesar-besaran dan otoritas pinjaman: "menjadi bukti", "memegang peranan penting", "favorit warga lokal", "menurut para ahli".
- Kata yang khas teks mesin: "sempurna", "unik", "tak terlupakan", "memanjakan lidah", "perpaduan harmonis", "cita rasa yang kaya".
- Bahasa kantor: "merupakan" dan "adalah" di setiap kalimat, kalimat pasif bertumpuk, "dilakukan", "melakukan" di tempat kata kerja biasa.
- Menulis tentang artikel atau menu, bukan tentang hidangannya: "di menu tertulis", "bagian ini membahas".
- Judul bagian yang diulang sebagai kalimat pertama di bawahnya.`,
};

// What a writer may state, shown identically to every writer. A fact a writer
// wants and cannot find here is left out, so the editions can only differ in
// how they say things, never in what they say.
function briefBlock({ facts, dish, site, promos, date }) {
  return `THE BRIEF - the same for every language edition. Every fact you state comes from here.

THE DISH
Name on the menu: ${dish.title}
Price: ${fullPrice(dish.price)}
Menu section: ${dish.cat || "-"}
Menu description: ${String(dish.desc ?? "").replace(/[—–]/g, "-") || "-"}
Publication date: ${date}

FACT DOSSIER - atomic facts, not text to copy or translate
${(facts || []).map((f) => `- ${String(f).replace(/[—–]/g, "-")}`).join("\n")}

VENUE FACTS - the only Signa facts you may state
${venueFacts(site)}

CURRENT REGULAR OFFERS - mention at most one, and only if it genuinely fits this dish
${promoFacts(promos)}

FACT RULES
- Every year, date, price, hour, count, name and link in your text is in this brief. If you want a fact that is not here, leave it out; do not reach for general knowledge. The other editions are checked against the same brief, and a number that appears in one of them only is a contradiction.
- Prices exactly as in the brief, in full ("93 000 IDR", never "93k"). Links and the phone number unchanged.`;
}

// The brief: one paid call before any edition is written. It turns the menu
// entry, the venue facts and the writer's knowledge of the dish's history into
// a list of atomic claims in plain English. Every writer, English included,
// receives the same list. English used to write it as a by-product of its own
// article, which made English the original and the other two its derivatives.
export function briefPrompt({ dish, site, promos = [], date, usedAngles = [] }) {
  const avoid = usedAngles.length
    ? `\nANGLES ALREADY USED ON PAST POSTS - do not lean the dossier toward them:\n${usedAngles.map((a) => `- ${a}`).join("\n")}\n`
    : "";
  return `Prepare the fact brief for this week's dish story on the Signa Cafe website. Writers in English, Russian and Indonesian will each write their own article from your brief, and none of them will see the others. So the brief is the only thing their articles share: make it complete and exact.

THE DISH
Name on the menu: ${dish.title}
Price: ${fullPrice(dish.price)}
Menu section: ${dish.cat || "-"}
Menu description: ${String(dish.desc ?? "").replace(/[—–]/g, "-") || "-"}
Publication date: ${date}

VENUE FACTS
${venueFacts(site)}

CURRENT REGULAR OFFERS
${promoFacts(promos)}
${avoid}
RETURN
- sourceFacts: 12-18 atomic claims in plain English. One claim per item, no adjectives of praise, no metaphors, no opinions, no paragraph prose.
  - What is on Signa's plate, exactly as the menu says it, and the price in full ("93 000 IDR").
  - The real history of the dish category: named people, cities and years, stated accurately. If an origin story is disputed, write "The popular story is that...". If you are not sure of a date or a name, leave it out: the writers may only use what you give them.
  - How this kind of dish is generally made (technique from real culinary knowledge, not claims about Signa's kitchen).
  - Practical facts a guest would use: when the cafe serves it (from the hours), who it suits (only what follows from the menu text), what usually goes with it.
  - Never invent anything about Signa: no chef names, awards, sales figures, quotes or kitchen habits.
- slug: lowercase English words joined by hyphens: the dish and "nusa-dua". No date.
- tags: 3-8 lowercase English tags.

Return JSON only, matching the provided schema exactly.`;
}

export function briefSchema() {
  return {
    name: "signa_story_brief",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["slug", "tags", "sourceFacts"],
      properties: {
        slug: { type: "string" },
        tags: { type: "array", minItems: 3, maxItems: 8, items: { type: "string" } },
        sourceFacts: { type: "array", minItems: 10, maxItems: 18, items: { type: "string" } },
      },
    },
  };
}

// The English edition. Same brief as every other language, no special role.
export function userPrompt({ dish, site, promos, facts = [], usedAngles = [], date }) {
  const avoid = usedAngles.length
    ? `\nANGLES ALREADY USED - find a different way in:\n${usedAngles.map((a) => `- ${a}`).join("\n")}\n`
    : "";

  return `Write this week's English dish story.

${briefBlock({ facts, dish, site, promos, date })}
${avoid}
GEOGRAPHY - the weighting matters more than the list
Signa Cafe is in Nusa Dua, on the Bukit peninsula, a short drive from the Nusa Dua resort strip and from Ungasan. Its postal address in the venue facts names Kampial and Benoa: put the full address in the facts field, not in the lead, body or FAQ.

But Kampial is the street address, not the way anybody searches. These are the names people type, and the edition must use ALL of them. Put them where the sentence is about location: where the cafe is, where the guest is staying, the drive from the Bukit or Ungasan. One sentence that says where Signa sits carries all three honestly. Never attach a place name to a sentence about taste, texture or price:
  ${GEO_PRIMARY.en.join(", ")}

These are colour. The checker rejects the edition when they appear more than three times in lead, body and FAQ together, so use them once at most, or not at all, and NEVER in a title, an seoTitle, a description or a slug:
  ${GEO_SECONDARY.en.join(", ")}

So: a title or a description that needs a place takes Nusa Dua, the Bukit or Ungasan. Kampial earns one mention at most, and only when the sentence is genuinely about where the building stands or a route someone is driving.

POSITIONING TERMS - use every one literally at least once (the checker matches the exact phrase), inside sentences that would be there anyway
  ${POSITIONING.en.join(", ")}

WHAT TO WRITE
- lead: 1-2 sentences, under 200 characters, containing the dish name and one PRIMARY place name.
- 4 to 6 body sections, each a heading (h) and 1-3 paragraphs (p). Cover, in whatever order suits the dish: where it comes from and its real history; how it is actually made and what makes it hard; what is on Signa's plate (only what the menu says); when and with what to eat it here. Body 550-800 words, never fewer than 470: a dish with five ingredients makes a short post, so never pad. Each fact - the ingredients, the price, the opening hours - appears once in the body, not in every section; the address stays in the facts field. Let paragraph length follow the content. If a section runs short, add a real fact from the brief or a useful recommendation, never a flourish or an invented detail.
- At least one section genuinely useful to someone choosing a cafe: who the dish suits, whether children eat it, what time to come, what to drink with it.
- facts: 4-6 short label/value pairs. Origin, year, key ingredient, price, best time, who it suits.
- faq: 3-4 questions phrased the way people search, at least two containing a place name. Answers 1-3 sentences, self-contained, answering in the first sentence.
- title: the human headline.
- seoTitle: under 60 characters - dish, a PRIMARY place, hook.
- description: 140-160 characters, a real sentence, containing the dish name and one PRIMARY place name.
- keywords: 8-12 lowercase terms mixing dish terms, positioning terms and place names.
- category: one or two words.
- coverAlt: factual alt text under 120 characters, containing the dish name.

Return JSON only, matching the provided schema exactly.`;
}

// A Russian or Indonesian edition: a new article written by a native writer
// from the same brief the English writer had. No English prose reaches this
// prompt - not a paragraph, not a heading, not a title.
export function nativePrompt({ facts, dish, site, promos = [], lang, date, usedAngles = [] }) {
  const avoid = (label) => usedAngles.length ? `\n${label}\n${usedAngles.map((a) => `- ${a}`).join("\n")}\n` : "";
  if (lang === "ru") {
    return `Напиши русскую статью про блюдо "${dish.title}" для сайта Signa Cafe.

Ты - русскоязычный гастрономический автор. Перевода нет и не будет: английскую и индонезийскую версии пишут другие авторы по этому же брифу, и ты их не увидишь. Ниже только факты без абзацев и стиля. Сочини по ним свой текст по-русски: спокойная, ясная колонка о еде, связные абзацы, обычные слова. Заход, порядок разделов и заголовки выбирай сам - так, как этот материал выстроил бы русский автор.

${briefBlock({ facts, dish, site, promos, date })}
${avoid("Уже были такие заходы, найди другой:")}
ЯЗЫКОВОЙ КОНТРАКТ
${LANGUAGE_CONTRACT.ru}

КОМПОЗИЦИЯ
- 4-6 разделов на твой выбор. Заголовки звучат по-русски и говорят, о чём раздел.
- В title - русский заголовок с русским названием блюда; точное латинское название из меню можно дать в скобках один раз или оставить в seoTitle и coverAlt.
  В lead, основном тексте и FAQ используй нормальное русское название блюда:
  мильфей, паста с песто, сырники, пицца, бургер, салат или суп. Не вставляй
  слова pasta, pancakes, pizza, burger и другие английские названия в русскую прозу.
- Бренд всегда пиши ровно Signa Cafe, с обеих заглавных букв.
- Не транслитерируй обычные слова латиницей. Имена людей и книг, кроме брендов и названий из меню, пиши по-русски.
- Описывай вкус и сочетания конкретно. Не изображай личный визит, дегустацию
  или работу на кухне и не вставляй искусственное «я» ради авторской оценки.
- Объём основного текста - 550-800 слов, но не меньше 470. Короткое блюдо - короткий текст: не добирай объём повторами. Состав, цену и часы работы называй в тексте по одному разу. Абзацы разной длины.
- Не приписывай кухне Signa свойств блюда, которых нет в фактах («лист не размокает», «соус не тяжёлый»).

ИСПРАВИТЬ ОБЯЗАТЕЛЬНО
- Канцелярит, кальки, английский порядок слов.
- Псевдолитературность и метафоры ради метафор. Не одушевляй еду, погоду,
  район или кафе. Запрещены обороты вроде «блюдо спорит с жарой», «точка
  маршрута», «без музейной пыли», «зелёная пауза», «туристический компромисс»,
  «никакой философии», «авторская оценка», «простота не извиняется»,
  «без сладкого сценария», «утро без переговоров», «тарелка аргументирует». Пиши
  конкретно: что приготовлено, какой вкус, когда заказать и кому подойдёт.
- Цепочки одинаково начатых предложений. Три подряд "Если..." - переписать.
- Повтор подлежащего там, где по-русски нужно местоимение или пропуск.
- Английские слова внутри русского текста. Разделы и теги меню перевести: breakfast - завтрак, Popular - популярное, veg - вегетарианское. Имена собственные латиницей оставить.
- Пересказ служебных полей меню - убрать.
- Неверную сочетаемость глаголов и существительных.
- Одинаковую длину абзацев. Но без драматичных абзацев в одну строку: такой абзац допустим один раз и только как практическая заметка.
- Афоризмы и фразы-панчлайны в конце абзацев. Тавтологию («Манго придаёт напитку густоту, поэтому напиток ощущается более густым»). Рассуждения про меню и его описание («в описании нет сведений», «полезнее прочитать состав»): пиши о самом блюде.
- Конструкцию «не X, а Y» больше двух раз на текст.
- Районы в предложениях не про место («В жаркий день на Буките напиток может заменить десерт»). Район называется там, где речь о том, где кафе, где живёт гость или откуда ехать.
- Всё, что идёт тройками: три прилагательных, три примера, три придаточных подряд.
- Предложение-итог в конце каждого абзаца, которое пересказывает абзац. Вырезать.
- Нагромождение оговорок: "часто", "как правило", "многие считают" подряд. Одно «обычно» там, где это правда, - нормально.
- Пустые концовки: "дают ясный ответ", "честное знакомство с", "в чистом виде".
- Цены писать полностью: "93 000 IDR", не "93k".
- Сохраняй единицы: 2 scrambled eggs - «скрэмбл из двух яиц», а не две порции.
- Не обещай тишину, свободные столы или ежедневные публикации без подтверждения.

ГЕОГРАФИЯ, SEO И ФОРМА
- Нуса Дуа, Букит и Унгасан должны встретиться естественно. Кампьял, Беноа и Джимбаран - вместе не более двух упоминаний и никогда в title, seoTitle и description.
- Если приводишь полный адрес, слова Kampial и Benoa уже занимают оба допустимых
  упоминания: тогда вообще не пиши Джимбаран и не повторяй Кампьял или Беноа.
- seoTitle должен быть не длиннее 58 символов, description - не длиннее 155.
- Слова позиционирования: ${POSITIONING.ru.join(", ")}.
- Каждая из пяти фраз выше должна встретиться буквально хотя бы один раз. Не
  заменяй «семейное кафе» на «семейное место» и не пропускай «с детьми».
- Не начинай три соседних предложения одним словом, особенно «для», «это»,
  «здесь», «если» или названием блюда.
- Тире только короткое "-". Без восклицательных знаков и эмодзи.
- FAQ остаются поисковыми запросами, минимум в двух - название места; ответ отвечает первым предложением.
- Ровно две FAQ-формулировки должны буквально содержать Нуса Дуа, Букит или
  Унгасан. Перед возвратом JSON пересчитай районы, обязательные фразы и FAQ.
- facts: 4-6 пар «метка - значение» по-русски. keywords: 8-12 поисковых фраз строчными буквами, как их набирают по-русски. category: одно-два слова. coverAlt: до 120 символов, с названием блюда.

Верни JSON ровно по заданной схеме.`;
  }

  return `Tulis artikel berbahasa Indonesia tentang "${dish.title}" untuk situs Signa Cafe di Nusa Dua, Bali.

You are a native Indonesian food writer. There is no translation in this job: the English and Russian editions are written by other writers from this same brief, and you will never see them. Below are only facts, with no source paragraphs or headings. Build your own Indonesian article with its own angle, rhythm and section order, the way an Indonesian food writer would build it.

${briefBlock({ facts, dish, site, promos, date })}
${avoid("ANGLES ALREADY USED - find a different way in:")}
LANGUAGE CONTRACT
${LANGUAGE_CONTRACT.id}

COMPOSITION
- 4-6 sections of your choosing. Never number section headings. Write natural headings without "1.", "2." or
  any other outline markers.
- Write 550-800 words, never fewer than 470, with varied paragraph lengths. Never repeat a fact to fill space: the ingredients, price and hours each appear once in the body.
- Do not credit Signa's kitchen with qualities the facts do not state.
- Describe flavours and combinations plainly. Do not fabricate a personal
  visit, tasting experience or kitchen role to sound human.

MUST FIX
- English word order, calqued idiom, stiff formal register where everyday language belongs.
- Three or more consecutive sentences opening the same way.
- Paragraphs all the same length. But no dramatic one-line paragraphs: at most one, and only as a practical note.
- Aphorisms and punchline sentences, tautology, and talk about the menu card or its description instead of the dish.
- The "bukan X, tetapi Y" frame more than twice.
- Place names in sentences that are not about place.
- Everything arriving in threes - three adjectives, three examples, three clauses.
- A summary sentence at the end of every paragraph restating the paragraph. Cut it.
- Stacked hedging: "biasanya", "pada umumnya", "banyak orang bilang" piled up to avoid committing. One "biasanya" where it is true is fine.
- Marketing filler and empty closing lines.
- Prices written in full, e.g. "93 000 IDR".
- English menu-copy inside Indonesian sentences. The exact dish name may stay
  in English, as may brands and established food names such as Nutella,
  mozzarella, parmesan, espresso, croissant and brunch. Translate everything
  else: cream sauce -> saus krim; grilled chicken -> ayam panggang; broccoli ->
  brokoli; red onion -> bawang bombai merah; soft-spicy -> pedas ringan; sesame
  seeds -> biji wijen; homemade -> buatan sendiri; coffee -> kopi; breakfast ->
  sarapan; lunch -> makan siang; early dinner -> makan malam lebih awal; late
  dinner -> makan malam larut; last order -> pesanan terakhir. Never quote the
  English menu description or any complete English sentence.

GEOGRAPHY, SEO AND FORM
- Use Nusa Dua, Bukit and Ungasan naturally. The full official address may
  appear once in facts, copied exactly from venue facts. Never paraphrase street
  names into invented directions. Omit secondary districts in the body instead
  of changing the address. Do not invent quiet mornings, seat availability or
  daily social updates.
- Use natural Indonesian phrases: telur orak-arik, bacon sapi, sarapan ala
  Inggris, bekerja seharian. Avoid literal English sensory phrases such as
  "telur memberi lembut" or "sayuran menahan berat".
- Keep seoTitle at 58 characters or fewer and description at 155 characters or fewer.
- The positioning terms: ${POSITIONING.id.join(", ")}.
- Each positioning term above must appear literally at least once. Exactly two
  FAQ questions must literally name Nusa Dua, Bukit or Ungasan. Count both
  requirements before returning JSON.
- Do not start three neighbouring sentences with the same word, especially
  "di", "untuk", "ini", "kalau" or the dish name.
- Only the short hyphen "-". No exclamation marks, no emoji.
- The FAQ stay search-shaped, at least two naming a place, each answered in the first sentence.
- facts: 4-6 label/value pairs in Indonesian. keywords: 8-12 lowercase Indonesian search phrases. category: one or two words. coverAlt: under 120 characters, with the dish name.

Return JSON matching the provided schema exactly.`;
}

// Kept for old notes and tests; the name described the 2026-11 pipeline.
export const transcreationPrompt = nativePrompt;

// One native editor pass over every accepted edition, English included
// (04.12.2026; RU and ID since 26.11.2026). The editor sees only its own
// language's article. The generator discards any edit that fails validate(),
// changes the section count or states a number or link the brief lacks.
export function editorPrompt({ body, dish, lang, site = {} }) {
  const sections = body.blocks.length;
  const reviews = site.reviewCount ? `«больше ${Math.floor(Number(site.reviewCount) / 100) * 100}» или точно ${site.reviewCount}` : "точное число из фактов";
  if (lang === "ru") {
    return `Ниже русская статья о блюде "${dish.title}" для сайта семейного кафе Signa Cafe в Нуса Дуа (Бали). Её написал автор по фактам. Отредактируй её как хороший редактор колонки о еде: текст должен читаться как живой русский, написанный человеком, - спокойно, ясно, связными абзацами, обычными словами.

ИСПРАВИТЬ
- Повторы. Состав блюда, цену и часы работы называй в тексте по одному разу. Вычеркни фразы и абзацы, которые пересказывают уже сказанное.
- Вату и пустые фразы: «не требует длинного объяснения», «вкус строится на сочетании», «соус связывает слои», «в составе нет неожиданной логики», «понятный выбор». Убрать или заменить конкретикой из фактов.
- Рассуждения про меню и его описание («в меню блюдо указано как», «описание короткое», «это блюдо из раздела»): писать о самом блюде.
- Тавтологию, афоризмы, олицетворения еды, погоды и кафе, пафос.
- Свойства, которые текст приписывает кухне Signa без опоры на факты («лист не размокает», «тост всегда хрустит»).
- Кальки, канцелярит, английский порядок слов, повтор подлежащего там, где по-русски нужно местоимение.
- Конструкцию «не X, а Y» больше двух раз.
- Букву ё там, где она нужна (тёплый, даёт, лёгкий, ещё), и кавычки «ёлочки».
- Число отзывов: ${reviews}, но не «более чем ${site.reviewCount || "N"}».
- Запрещены обороты (валидатор отклонит текст): ${[...RU_DEAD, ...RU_CRINGE].map((x) => `«${x}»`).join(", ")}.

ПРИЗНАКИ МАШИННОГО ТЕКСТА - убрать каждый
${AI_TELLS.ru}

ЯЗЫКОВОЙ КОНТРАКТ - по нему писал автор, по нему же проверяй
${LANGUAGE_CONTRACT.ru}

СОХРАНИТЬ
- Все факты: цены в формате «93 000 IDR», часы, адрес, имена, даты, состав. Не добавляй ни одного числа, даты, имени или ссылки, которых нет в статье: другие языковые версии написаны по тем же фактам, и новое число их рассогласует.
- Ровно ${sections} разделов (blocks): не объединяй и не добавляй. В каждом разделе 1-4 абзаца.
- Основной текст (lead, заголовки и абзацы) не короче 470 слов. Если после вычёркивания повторов он короче, добавь полезную конкретику из фактов: когда заказывать, с чем, кому подойдёт. Не воду.
- Нуса Дуа, Букит и Унгасан - каждое хотя бы раз в тексте или FAQ. Кампьял, Беноа и Джимбаран - вместе не больше трёх раз и никогда в title, seoTitle и description.
- Слова позиционирования буквально хотя бы по одному разу: ${POSITIONING.ru.join(", ")}.
- Абзацы разной длины: самый длинный хотя бы на 12 слов длиннее самого короткого.
- Три соседних предложения не начинаются одним словом. Тире только короткое "-". Без восклицательных знаков и эмодзи. Никаких строчных латинских слов в прозе, кроме названий из меню и Signa Cafe.
- FAQ остаются поисковыми вопросами, хотя бы в одном - название места; ответ отвечает первым же предложением.
- seoTitle не длиннее 58 символов, description не длиннее 155.

Верни JSON ровно той же структуры.

СТАТЬЯ:
${JSON.stringify(body, null, 2)}`;
  }
  if (lang === "en") {
    return `Below is the English article about "${dish.title}" for the website of Signa Cafe, a family cafe in Nusa Dua, Bali. A staff writer wrote it from a fact brief. Edit it as a good food-column editor would, so it reads as written by a person who knows food and the Bukit: calm, clear, connected paragraphs, plain words, the ordinary connectives a person uses (so, but, which is why, usually).

FIX
- Repetition: the ingredients, the price and the opening hours appear once each in the body. Cut sentences and paragraphs that restate what was already said.
- Filler: "the flavours come together", "the sauce ties it all together", "a simple choice that works". Cut it or replace it with a concrete fact from the article.
- Talk about the menu or its description instead of the dish.
- Tautology, personified food or weather, pathos, marketing words ("culinary journey", "burst of flavour", "hidden gem", "must-try", "perfectly balanced").
- Qualities credited to Signa's kitchen that the facts do not state.
- Place names in sentences that are not about place.

SIGNS OF MACHINE-WRITTEN PROSE - remove every one
${AI_TELLS.en}

KEEP
- Every fact: prices exactly as written, hours, address, names, dates, ingredients. Add no number, date, name or link that is not already in the article: the other language editions are written from the same facts, and a new number makes them disagree.
- Exactly ${sections} sections (blocks): do not merge or add any. 1-3 paragraphs each.
- A body (lead, headings and paragraphs) of at least 470 words. If cutting repetition makes it shorter, add useful specifics from the article's own facts, never filler.
- Nusa Dua, Bukit and Ungasan at least once each in the body or FAQ. Kampial, Benoa and Jimbaran together at most three times, never in title, seoTitle or description.
- The positioning terms literally, at least once each: ${POSITIONING.en.join(", ")}.
- Paragraph lengths vary: the longest is at least 12 words longer than the shortest.
- Never three neighbouring sentences opening with the same word ("The dish... The dish... The dish..."). Only the short hyphen "-". No exclamation marks, no emoji.
- The FAQ stay search-shaped, at least one naming a place, each answered in its first sentence.
- seoTitle at most 60 characters, description at most 160.

Return JSON with exactly the same structure.

ARTICLE:
${JSON.stringify(body, null, 2)}`;
  }
  return `Di bawah ini artikel berbahasa Indonesia tentang "${dish.title}" untuk situs Signa Cafe, kafe keluarga di Nusa Dua, Bali. A native writer wrote it from a fact sheet. Edit it as a good Indonesian food-column editor would, so it reads as natural Indonesian written by a person: calm, clear, connected paragraphs, everyday words.

FIX
- Repetition: the ingredients, the price and the opening hours appear once each in the body. Cut sentences and paragraphs that restate what was already said.
- Filler and empty lines ("rasanya dibangun dari perpaduan", "saus menyatukan lapisan", "tidak perlu penjelasan panjang"). Cut them or replace them with a concrete fact.
- Talk about the menu or its description ("di menu tercantum sebagai", "deskripsinya singkat"): write about the dish itself.
- Tautology, aphorisms, personified food or weather, pathos.
- Qualities credited to Signa's kitchen that the facts do not state.
- Calques, stiff formal register, English word order.
- The "bukan X, tetapi Y" frame more than twice.

TANDA TEKS MESIN - hapus semuanya
${AI_TELLS.id}

LANGUAGE CONTRACT - the writer followed it; check against it
${LANGUAGE_CONTRACT.id}

KEEP
- Every fact: prices exactly as written, hours, address, names, dates, ingredients. Add no number, date, name or link that is not already in the article: the other language editions are written from the same facts, and a new number makes them disagree.
- Exactly ${sections} sections (blocks): do not merge or add any. 1-4 paragraphs each. Never number the headings.
- A body (lead, headings and paragraphs) of at least 470 words. If cutting repetition makes it shorter, add useful specifics from the facts, never filler.
- Nusa Dua, Bukit and Ungasan at least once each in the body or FAQ. Kampial, Benoa and Jimbaran together at most three times, never in title, seoTitle or description.
- The positioning terms literally, at least once each: ${POSITIONING.id.join(", ")}.
- Paragraph lengths vary: the longest is at least 12 words longer than the shortest.
- No English menu copy inside Indonesian sentences (breakfast, lunch, pancakes, homemade, cream sauce, grilled chicken and the like - use the Indonesian words). The exact dish name may stay in English.
- Never three neighbouring sentences opening with the same word. Only the short hyphen "-". No exclamation marks, no emoji.
- The FAQ stay search-shaped, at least one naming a place, each answered in its first sentence.
- seoTitle at most 58 characters, description at most 155.

Return JSON with exactly the same structure.

ARTICLE:
${JSON.stringify(body, null, 2)}`;
}

// JSON schema handed to the API so the model cannot drift from the shape
// data/stories.json expects.
export function bodySchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: ["title", "seoTitle", "description", "keywords", "category", "coverAlt", "lead", "blocks", "facts", "faq"],
    properties: {
      title: { type: "string" },
      seoTitle: { type: "string" },
      description: { type: "string" },
      keywords: { type: "array", minItems: 6, maxItems: 14, items: { type: "string" } },
      category: { type: "string" },
      coverAlt: { type: "string" },
      lead: { type: "string" },
      blocks: {
        type: "array",
        minItems: 4,
        maxItems: 6,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["h", "p"],
          properties: { h: { type: "string" }, p: { type: "array", minItems: 1, maxItems: 3, items: { type: "string" } } },
        },
      },
      facts: {
        description: "Public factual labels and values only. Never include comments about prompts, JSON, task compliance or internal instructions.",
        type: "array",
        minItems: 4,
        maxItems: 6,
        items: { type: "array", minItems: 2, maxItems: 2, items: { type: "string" } },
      },
      faq: {
        type: "array",
        minItems: 3,
        maxItems: 4,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["q", "a"],
          properties: { q: { type: "string" }, a: { type: "string" } },
        },
      },
    },
  };
}

// The whole post, for callers that still validate one object with every
// language. The generator itself asks for one edition per call (bodySchema).
export function schema(langs = LANGS) {
  const props = {
    slug: { type: "string" },
    tags: { type: "array", minItems: 3, maxItems: 8, items: { type: "string" } },
  };
  for (const l of langs) props[l] = bodySchema();
  return {
    name: "signa_story",
    strict: true,
    schema: { type: "object", additionalProperties: false, required: ["slug", "tags", ...langs], properties: props },
  };
}


/**
 * Re-anchor a published post on the districts people actually search for.
 *
 * The early posts spent the title, the seoTitle and the description on Kampial,
 * which is the street address and almost nobody's search term. This rewrites
 * only those short fields plus the lead - the body keeps its text, because a
 * couple of address mentions inside 800 words read as location colour, which is
 * what they should have been all along.
 */
export function geoFixPrompt(post, langs) {
  const per = langs.map((l) => `
${LANG_NAME[l]}
  title:       ${post[l].title}
  seoTitle:    ${post[l].seoTitle || ""}
  description: ${post[l].description}
  lead:        ${post[l].lead}
  must use one of: ${GEO_PRIMARY[l].join(", ")}
  must NOT contain: ${GEO_SECONDARY[l].filter((g) => !/bali/i.test(g)).join(", ")}`).join("\n");

  return `These four short fields of a published post are anchored on the wrong place name.

${per}

Rewrite each of them so the place they name is one of that language's primary districts instead. Rules:

- Keep the same dish, the same facts, the same angle and the same voice. This is a re-anchoring, not a rewrite.
- Keep each field in its own language, written as a native speaker would. Do not translate between the versions.
- title: a human headline, not a keyword string.
- seoTitle: under 60 characters.
- description: 140-160 characters, one real sentence.
- lead: 1-2 sentences, under 200 characters, containing the dish name.
- No long dashes, no exclamation marks. Prices in full form, never "93k".
- The forbidden names must not appear in any of the four fields.

Return only the four fields per language.`;
}

export function geoFixSchema(langs) {
  const one = {
    type: "object", additionalProperties: false,
    required: ["title", "seoTitle", "description", "lead"],
    properties: {
      title: { type: "string" }, seoTitle: { type: "string" },
      description: { type: "string" }, lead: { type: "string" },
    },
  };
  return {
    name: "signa_geo_fix",
    schema: {
      type: "object", additionalProperties: false,
      required: langs,
      properties: Object.fromEntries(langs.map((l) => [l, one])),
    },
  };
}
