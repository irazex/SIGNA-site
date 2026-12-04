// Cross-language fact check for the weekly Stories (04.12.2026).
//
// Every language edition is written separately from one brief, so no edition
// is a translation of another. The price of that independence is that nothing
// ties the editions to each other except the brief. This check is that tie:
// every number and every link an edition states must come from the brief, and
// the subject's price must be stated. Editions that agree with the brief agree
// with each other.
//
// It reads digits only. "Two eggs" and "dua telur" are not compared - a writer
// who spells a count out cannot drift on a price or a year, which is what this
// is for. Numbers under 13 are skipped for the same reason: "4 pieces" lives
// in the menu text, but so does "1-2 people", and a rejected Thursday costs
// more than a stray small count.
//
// Kept in sync by hand between signa.cafe and ijenspa.com (tools/story-facts.mjs).

const TIME = /\b\d{1,2}[:.]\d{2}\b/g;
const ISO_DATE = /\b\d{4}-\d{2}-\d{2}\b/g;
// Path characters are ASCII only: Chinese and Korean prose runs straight into
// a link with no space ("ijenspa.com/book线上完成"), and a greedy path would
// swallow the sentence and the phone number after it.
const URL = /\bhttps?:\/\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+|\b(?:www\.)?[a-z0-9][a-z0-9-]*\.(?:cafe|com|net|org|id|ru|co|me|io|link|ly|gl)(?:\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]*)?/gi;
// "93 000", "93,000", "93.000", "93 000" (no-break) are one number; "4,8" is two.
const NUMBER = /\d{1,3}(?:[   .,]\d{3})+(?!\d)|\d+/g;

// Phone numbers are compared as digit strings: "+62 812-3456" and
// "0812 3456" are one number written two ways, not two numbers.
const PHONE = /(?:\+|\b0)\d[\d\s().-]{7,}\d/g;
const phoneKey = (s) => String(s).replace(/\D/g, "").replace(/^(?:62|0)/, "");

const CENTURY_WORDS = {
  eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16,
  seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, "twenty-first": 21,
};

const toInt = (s) => Number(String(s).replace(/[^\d]/g, ""));

export function phonesIn(text) {
  return [...new Set((String(text).match(PHONE) || []).map(phoneKey).filter((d) => d.length >= 8))];
}

export function normLink(u) {
  return String(u).toLowerCase()
    .replace(/^https?:\/\//, "").replace(/^www\./, "")
    .replace(/[.,;:!?]+$/, "").replace(/\/+$/, "");
}

export function linksIn(text) {
  return [...new Set((String(text).match(URL) || []).map(normLink))];
}

export function timesIn(text) {
  return [...new Set((String(text).match(TIME) || []).map((t) => t.replace(".", ":").padStart(5, "0")))];
}

export function numbersIn(text, min = 13) {
  const t = String(text).replace(URL, " ").replace(PHONE, " ").replace(ISO_DATE, " ").replace(TIME, " ");
  return [...new Set((t.match(NUMBER) || []).map(toInt).filter((n) => Number.isFinite(n) && n >= min))];
}

/** Everything a reader sees in one edition, as one string. */
export function editionText(b) {
  if (!b) return "";
  return [
    b.title, b.seoTitle, b.description, b.coverAlt, b.lead,
    ...(b.blocks || []).flatMap((x) => [x.h, ...(x.p || [])]),
    ...(b.faq || []).flatMap((f) => [f.q, f.a]),
    ...(b.facts || []).flat(),
  ].filter(Boolean).join("\n");
}

/**
 * The allowed set: whatever the brief, the venue facts and the menu entry say.
 * `extraNumbers` covers derived figures a prompt itself suggests (a rounded
 * review count, the publication year).
 */
export function allowedFrom(sources, extraNumbers = []) {
  const text = sources.filter(Boolean).map((s) => (typeof s === "string" ? s : JSON.stringify(s))).join("\n");
  const numbers = new Set([...numbersIn(text), ...extraNumbers.map(Number)]);
  // A year in the brief also allows its decade and its century: "1894" lets a
  // writer say "the 1890s" or "the 19th century" ("abad ke-19"), which is the
  // same fact at a coarser grain, not a new one.
  // "the nineteenth century" in the brief allows "19th", "abad ke-19", "19世纪".
  for (const m of text.toLowerCase().matchAll(/\b(eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|twenty-first)[\s-]+centur/g)) {
    numbers.add(CENTURY_WORDS[m[1]]);
  }
  for (const n of [...numbers]) {
    if (n >= 1000 && n <= 2100) {
      numbers.add(Math.floor(n / 10) * 10);
      numbers.add(Math.floor(n / 100));
      numbers.add(Math.floor(n / 100) + 1);
    }
  }
  // A four-digit thousand written as "1200" or "1 200" is the same number;
  // numbersIn already normalises both. Add a link's host on its own too, so
  // "instagram.com/signa.cafe" allows a bare mention of the profile path.
  const links = new Set(linksIn(text));
  for (const l of [...links]) links.add(l.split("/")[0]);
  return { numbers, links, times: new Set(timesIn(text)), phones: new Set(phonesIn(text)) };
}

/**
 * Issues for one edition. `prices` are the subject's prices as integers
 * (79000), at least one of which the edition must state.
 */
export function factIssues(body, lang, allowed, { prices = [] } = {}) {
  const tag = lang.toUpperCase();
  const text = editionText(body);
  const issues = [];

  const stray = numbersIn(text).filter((n) => !allowed.numbers.has(n));
  if (stray.length) {
    issues.push(`${tag}: numbers not in the brief: ${stray.slice(0, 6).join(", ")} - every year, price and figure must come from the brief so all languages agree`);
  }
  const badTimes = timesIn(text).filter((t) => allowed.times.size && !allowed.times.has(t));
  if (badTimes.length) issues.push(`${tag}: times not in the brief: ${badTimes.join(", ")}`);

  // A path must be one the brief gives: "ijenspa.com/promo" on an allowed host is
  // still a link nobody checked. A bare host is allowed by allowedFrom.
  const badLinks = linksIn(text).filter((l) => !allowed.links.has(l));
  if (badLinks.length) issues.push(`${tag}: links not in the brief: ${badLinks.slice(0, 4).join(", ")}`);

  const badPhones = phonesIn(text).filter((p) => !allowed.phones?.has(p));
  if (badPhones.length) issues.push(`${tag}: phone number differs from the brief`);

  if (prices.length) {
    const stated = new Set(numbersIn(text, 1000));
    if (!prices.some((p) => stated.has(p))) {
      issues.push(`${tag}: the price (${prices.map((p) => p.toLocaleString("en-US")).join(" / ")}) is not stated`);
    }
  }
  return issues;
}

/** Prices of the subject as integers: "79k", "79 000 IDR", "Rp 179,000 (30 min) · Rp 299,000 (60 min)". */
export function pricesOf(label) {
  const s = String(label || "");
  const k = s.match(/^\s*(\d+(?:[.,]\d+)?)\s*k\s*$/i);
  if (k) return [Math.round(parseFloat(k[1].replace(",", ".")) * 1000)];
  return numbersIn(s, 1000);
}
