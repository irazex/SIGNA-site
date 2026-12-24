#!/usr/bin/env node
// Weekly Stories generator. Picks a dish that has never been written about,
// pulls the dish photo out of Syrve, prepares one fact brief, has a writer of
// each language (EN, RU, ID) write their own article from it, runs a native
// editor over each, checks every edition against the brief and writes the
// post into data/stories.json. No edition is translated from another.
//
//   node tools/story-gen.mjs                        one post, next free Thursday
//   node tools/story-gen.mjs --count 3 --date 2026-09-10
//   node tools/story-gen.mjs --dish "burrata pizza" force a dish by name or id
//   node tools/story-gen.mjs --rewrite <slug>       redo an existing post in place
//   node tools/story-gen.mjs --addlang id           add a missing language to every post
//   node tools/story-gen.mjs --edit-only id         rewrite one language from the post's brief
//   node tools/story-gen.mjs --polish <slug|all>    one editor pass over existing editions
//   node tools/story-gen.mjs --fix-geo              re-anchor titles/descriptions on the searched districts
//   node tools/story-gen.mjs --dry-run              print, write nothing
//
// Exit codes: 0 ok, 1 hard failure, 2 nothing to do.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { systemPrompt, userPrompt, nativePrompt, briefPrompt, briefSchema, bodySchema, editorPrompt, venueFacts, fullPrice,
         LANGUAGE_CONTRACT, RU_DEAD, RU_CRINGE, geoFixPrompt, geoFixSchema,
         LANGS, GEO, GEO_PRIMARY, GEO_SECONDARY, POSITIONING } from "./story-prompt.mjs";
import { allowedFrom, factIssues, pricesOf, editionText } from "./story-facts.mjs";
import { fetchDishPhoto } from "./dish-photo.mjs";
import { record as recordCost, spentOn, spentInMonth, pricing, load as loadCosts } from "./cost-ledger.mjs";
import { openDraft, draftedDish } from "./story-draft.mjs";
import { nextStoryDate, baliDate } from "./story-schedule.mjs";
import { validatedEdition, polishedEdition, qualityFeedback, repeatedSentenceOpening } from "./story-quality.mjs";
import { requestCeiling, checkBudget } from "./story-budget.mjs";
import { lockGenerator, pendingResponse, savePending, clearPending, assertNoPending, definiteCreateRejection } from "./story-runtime.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORIES = path.join(ROOT, "data", "stories.json");
const CONTENT = path.join(ROOT, "content.json");
const SYRVE = path.join(ROOT, "data", "syrve-menu.json");

// Bottled drinks are somebody else's product, not Signa's cooking, so they make
// weak dish stories. Everything else in the menu is fair game.
// Bought-in bottles have no story of Signa's own - the label already tells it.
const SKIP_CATEGORIES = /^(BOTTLES|SPIRITS|BEER|WINES BY GLASS)/i;

// Names that are not dishes: a bulk preorder, a resold bottle, or the "build
// your own" placeholder. A weekly story needs something a reader can order and
// eat this afternoon.
const SKIP_NAMES = /preorder|\b\d+\s*(kg|pcs)\b|\bcreate your meal\b|^(borjomi|coca-cola|coke|sprite|fanta)\b|\b\d,\d+\s*l\b/i;

// ---------- cli ----------
const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i === -1 ? d : argv[i + 1]; };
const has = (n) => argv.includes(`--${n}`);

const opts = {
  count: Number(flag("count", 1)),
  date: flag("date"),
  back: has("back"),
  dish: flag("dish"),
  rewrite: flag("rewrite"),
  addlang: flag("addlang"),
  editOnly: flag("edit-only"),
  // --polish <slug|all>: run the native editor over existing RU/ID editions.
  polish: flag("polish"),
  // --no-edit: skip the editor pass of a new post (one call per language).
  noEdit: has("no-edit"),
  fixGeo: has("fix-geo"),
  recoverBilled: has("recover-billed"),
  slug: flag("slug"),
  // gpt-5.5 - the owner's decision, 05.09.2026, taken against measured numbers.
  //
  // From the account's own usage export that day, not estimated:
  //   gpt-5.5-pro   26 calls  $96.69   $3.72 a call   20 224 output tokens a call
  //   gpt-5.5       14 calls   $1.64   $0.12 a call    3 526 output tokens a call
  //
  // Pro is 6x the price per token AND writes 5x the tokens, because half of
  // what it bills is reasoning that never reaches the article - ~30x a call.
  // At $0.40 a post gpt-5.5 puts a 52-post year at about $21, so the cheaper
  // models below it were rejected on quality, not cost: the saving between
  // them is a few dollars a year and the Russian has to read native.
  model: flag("model", "gpt-5.5"),
  allowPro: has("allow-pro"),
  budget: Number(flag("budget", 5)),
  // A ceiling on the whole day, not just this run - three runs of $2 each is
  // the shape the 05.09 overspend actually had. Override per run with
  // --daily-cap, or for good with SIGNA_DAILY_CAP in the environment.
  dailyCap: Number(flag("daily-cap", process.env.SIGNA_DAILY_CAP || 3)),
  // $10 a month for post generation - the owner's figure, 05.09.2026. A post is
  // ~$0.40 on gpt-5.5, so a normal month (4-5 posts) uses a fifth of it; the
  // rest is headroom for rewrites and --addlang, not for a bigger model.
  monthlyCap: Number(flag("monthly-cap", process.env.SIGNA_MONTHLY_CAP || 10)),
  // The budget is forward-looking. The $96.69 of 05.09 is paid history; a cap
  // that counted it would refuse every Thursday until October and protect
  // nothing. Spend before this date is outside the budget window.
  capSince: flag("cap-since", process.env.SIGNA_CAP_SINCE || "2026-09-06"),
  langs: (flag("langs") || LANGS.join(",")).split(","),
  noPhoto: has("no-photo"),
  dryRun: has("dry-run"),
  verbose: has("verbose"),
};

let spentThisRun = 0;
let stopping = false;
const log = (...a) => console.log(...a);
const warn = (...a) => console.warn("  !", ...a);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

/** Minimal KEY=value reader - no dependency for one variable. */
function readDotEnv(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

function apiKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY.trim();

  // House rule: secrets live in .env. Checked first so a repo that has one
  // never silently falls through to an older copy of the key.
  const fromEnv = readDotEnv(path.join(ROOT, ".env")).OPENAI_API_KEY;
  if (fromEnv) return fromEnv;

  // Legacy sources, kept because removing them without a .env in place breaks
  // the Thursday cron on the VPS, which reads ~/.razex-creds/openai.txt.
  // Both are gitignored and chmod 600; .openai_key is also blocked in .htaccess.
  for (const f of [path.join(ROOT, ".openai_key"), path.join(os.homedir(), ".razex-creds", "openai.txt")]) {
    if (fs.existsSync(f)) return fs.readFileSync(f, "utf8").trim();
  }
  throw new Error("no OpenAI key: put OPENAI_API_KEY in .env, or set it in the environment");
}

// ---------- dates ----------
const iso = (d) => d.toISOString().slice(0, 10);
const shiftDays = (isoDate, n) => { const d = new Date(`${isoDate}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d); };

// ---------- dish catalog ----------
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-zа-я0-9]+/gi, " ").trim();

// Syrve is the real menu (194 dishes with photos); content.json is the fallback
// for a machine that cannot reach the RPC adapter.
// The POS prefixes names with marker emoji - ⭐️ signature, 🌱 vegetarian,
// 🐟/🐔 protein. They are shelf labels for the till, not part of the dish name,
// and they must not reach a title, a slug or a meta description.
const cleanName = (s) =>
  String(s).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2B00}-\u{2BFF}]/gu, "")
           .replace(/\s{2,}/g, " ").trim();

function catalog() {
  if (fs.existsSync(SYRVE)) {
    const c = readJson(SYRVE);
    return c.dishes
      .filter((d) => !SKIP_CATEGORIES.test(d.category) && !SKIP_NAMES.test(d.name))
      .map((d) => ({
        key: d.id, title: cleanName(d.name), price: d.priceLabel, cat: d.category,
        desc: d.desc, imageUrl: d.imageUrl, source: "syrve",
      }));
  }
  warn("no data/syrve-menu.json - falling back to the 12 dishes in content.json");
  return (readJson(CONTENT).menu || []).filter((d) => d.img).map((d) => ({
    key: `menu:${d.id}`, title: d.title, price: d.price, cat: d.cat,
    desc: d.desc, badge: d.badge, tags: d.tags, img: d.img, source: "content",
  }));
}

function usedKeys(posts) {
  const s = new Set();
  for (const p of posts) {
    if (p.dish?.name) s.add(norm(p.dish.name));
    if (p.dish?.syrveId) s.add(p.dish.syrveId);
    if (p.dish?.menuId != null) s.add(`menu:${p.dish.menuId}`);
    if (p.cover) s.add(`img:${p.cover}`);
  }
  return s;
}
const isUsed = (d, keys) => keys.has(norm(d.title)) || keys.has(d.key) || (d.img && keys.has(`img:${d.img}`));

// Past angles in each language's own words: a writer is shown its own
// language's past titles, never another language's.
const anglesOf = (posts) => Object.fromEntries(LANGS.map((l) => [l, posts.filter((p) => p[l]?.title).map((p) => `${p.dish?.name}: ${p[l].title}`)]));
// An existing post keeps the price it was published with, so a new or edited
// edition agrees with the editions already live; --rewrite takes today's menu.
const dishFor = (post, cat, { livePrice = false } = {}) => {
  const d = cat.find((x) => norm(x.title) === norm(post.dish?.name));
  if (!d) return { title: post.dish?.name || post.slug, price: post.dish?.price, cat: post.en?.category || "Menu", desc: "" };
  return livePrice || !post.dish?.price ? d : { ...d, price: post.dish.price };
};
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);

// ---------- model ----------
// The Responses API, not chat/completions: the pro models are only served there.
// Requests run in background mode and we poll, because a pro generation can take
// many minutes and a held-open socket dies long before the answer arrives.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(key, pathname, init = {}, attempts = 4) {
  let lastErr;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(`https://api.openai.com/v1${pathname}`, {
        ...init,
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init.headers || {}) },
        signal: AbortSignal.timeout(120000),
      });
      return { ...await res.json(), _httpStatus: res.status };
    } catch (e) {
      lastErr = e;
      if (attempt < attempts) await sleep(2000 * attempt);
    }
  }
  throw new Error(`network: ${lastErr.message}`);
}

/**
 * A background job bills for what it computes whether or not anyone is still
 * listening. On 05.09.2026 the client gave up at its own timeout and simply
 * threw - the job carried on to its 32000-token ceiling and was charged in
 * full, and because recordCost sits on the success path it never reached the
 * ledger. The daily cap reads that ledger, so it was blind to precisely the
 * failure mode that costs the most.
 *
 * So: cancel the job, then ask it once what it used, and record that even
 * though the run is being abandoned. An already-finished job ignores the
 * cancel; the usage read is what matters.
 */
async function abandon(key, id, { slug, date, stage, started, model = opts.model }) {
  if (!id) return false;
  try {
    await api(key, `/responses/${id}/cancel`, { method: "POST" }, 2);
    const job = await api(key, `/responses/${id}`, {}, 2);
    const u = job?.usage;
    if (u && (u.input_tokens || u.output_tokens)) {
      const entry = recordCost({
        slug, date, model, stage: `${stage}:abandoned`,
        usage: u, seconds: (Date.now() - started) / 1000, responseId: id,
      });
      spentThisRun += entry?.usd || 0;
      warn(`abandoned response ${id} cancelled - billed ${u.output_tokens || 0} output tokens`
        + `${entry?.usd ? ` ($${entry.usd.toFixed(2)})` : ""}, recorded`);
      return ["completed", "cancelled", "failed", "incomplete"].includes(job.status);
    } else {
      warn(`response ${id} has no final usage; new paid calls stay blocked`);
      return false;
    }
  } catch (e) {
    warn(`could not cancel response ${id}: ${e.message} - check the dashboard`);
    return false;
  }
}

async function chat({ key, messages, jsonSchema, maxTokens = 12000, stage = "write", slug = null, date = null }) {
  if (opts.recoverBilled) throw new Error("--recover-billed is GET-only; rejected or missing editions require review, no paid fallback allowed");
  if (stopping) throw new Error("generator is stopping; further paid calls blocked");
  assertNoPending();
  if (!fs.existsSync(path.join(ROOT, "data/story-costs.json"))) throw new Error("cost ledger missing; paid generation blocked");
  // Checked before the request, not after it: a ceiling that only notices the
  // overspend once the money is gone is not a ceiling.
  const today = spentOn();
  if (today >= opts.dailyCap) {
    throw new Error(`daily cap reached: $${today.toFixed(2)} spent today, cap is $${opts.dailyCap.toFixed(2)}.`
      + ` Everything already written is saved. Raise it for one run with --daily-cap <usd>,`
      + ` or permanently with SIGNA_DAILY_CAP.`);
  }
  const month = spentInMonth(undefined, opts.capSince);
  if (month >= opts.monthlyCap) {
    throw new Error(`monthly cap reached: $${month.toFixed(2)} spent this month, cap is $${opts.monthlyCap.toFixed(2)}.`
      + ` Everything already written is saved. The cap is the owner's budget for post generation;`
      + ` raise it for one run with --monthly-cap <usd> only with their say-so.`);
  }

  checkBudget({
    ceiling: requestCeiling({ messages, jsonSchema, maxTokens, model: opts.model, rates: pricing() }),
    daySpent: today, monthSpent: month, runSpent: spentThisRun,
    dailyCap: opts.dailyCap, monthlyCap: opts.monthlyCap, runCap: opts.budget,
  });

  // The retry inside api() re-sends on a network failure. For a POST that
  // creates a billed background job, a blind re-send is a second job running
  // in parallel - the key makes the server hand back the first one instead.
  const started = Date.now();
  const pending = { id: null, requestId: crypto.randomUUID(), model: opts.model, slug, date, stage, started };
  savePending(pending);
  let job = await api(key, "/responses", {
    method: "POST",
    headers: { "Idempotency-Key": pending.requestId },
    body: JSON.stringify({
      model: opts.model,
      input: messages.map((m) => ({ role: m.role === "system" ? "developer" : m.role, content: m.content })),
      text: { format: { type: "json_schema", name: jsonSchema.name, strict: true, schema: jsonSchema.schema } },
      max_output_tokens: maxTokens,
      ...(/^gpt-5\.5(?:-\d{4}-\d{2}-\d{2})?$/.test(opts.model) ? { reasoning: { effort: "low" } } : {}),
      background: true,
      store: true,
    }),
  }, 1); // Never retry an ambiguous creation of a billed job.
  if (job.error) {
    if (definiteCreateRejection(job._httpStatus)) clearPending(pending.requestId);
    throw new Error(`OpenAI: ${job.error.message || JSON.stringify(job.error)}`);
  }
  if (!job.id) throw new Error("response creation returned no ID; new paid calls blocked pending investigation");
  savePending({ ...pending, id: job.id });

  const LIMIT_MS = 40 * 60 * 1000;
  let text;
  try {
    while (job.status === "queued" || job.status === "in_progress") {
      if (Date.now() - started > LIMIT_MS) throw new Error(`response ${job.id} still ${job.status} after 40 minutes`);
      await sleep(5000);
      job = await api(key, `/responses/${job.id}`);
      if (job.error) throw new Error(`OpenAI: ${job.error.message || JSON.stringify(job.error)}`);
    }

    if (job.status === "incomplete") throw new Error(`model ran out of output budget (${job.incomplete_details?.reason}), raise max_output_tokens`);
    if (job.status !== "completed") throw new Error(`response ended as "${job.status}"`);

    text = job.output_text;
    if (!text) {
      for (const item of job.output || []) {
        for (const c of item.content || []) if (c.type === "output_text") text = c.text;
      }
    }
    if (!text) throw new Error("completed response carried no output text");
  } catch (e) {
    // Whatever went wrong, the job exists and is billing. Stop it and book it.
    if (await abandon(key, job?.id, { slug, date, stage, started })) clearPending(pending.requestId);
    throw e;
  }

  const secs = (Date.now() - started) / 1000;
  const u = job.usage || {};
  // Failed bookkeeping blocks the next paid call instead of treating it as $0.
  if (!Number.isFinite(u.input_tokens) || !Number.isFinite(u.output_tokens)) {
    throw new Error(`response ${job.id} has no usage; new paid calls blocked`);
  }
  const entry = recordCost({ slug, date, model: opts.model, stage, usage: u, seconds: secs, responseId: job.id });
  clearPending(pending.requestId);

  // Nothing stopped the expensive run on 05.09 until the money was gone. A run
  // now carries a ceiling and stops itself at it. Raise it with --budget <usd>.
  spentThisRun += entry?.usd || 0;
  if (spentThisRun > opts.budget) {
    throw new Error(`budget stop: this run has spent $${spentThisRun.toFixed(2)}, over the $${opts.budget.toFixed(2)} ceiling.`
      + ` Work already written is saved. Continue with --budget <higher>.`);
  }
  if (opts.verbose) {
    log(`    tokens: ${u.input_tokens}in + ${u.output_tokens}out (${u.output_tokens_details?.reasoning_tokens || 0} reasoning)`
      + ` in ${Math.round(secs)}s${entry?.usd ? ` = $${entry.usd.toFixed(2)}` : ""}`);
  }
  return JSON.parse(text);
}

function factDossier(source, storedFacts = null) {
  if (Array.isArray(storedFacts) && storedFacts.length) return storedFacts;

  // Legacy posts predate sourceFacts. Reduce their English edition to labels and
  // values only, so a native writer receives facts but never English paragraphs,
  // headings, jokes or sentence order that can leak into the new language.
  return (source?.facts || []).map(([label, value]) => `${label}: ${value}`);
}

function normalizeNativeBody(value, lang) {
  if (typeof value === "string") {
    return lang === "ru" ? value.replace(/signa cafe/gi, "Signa Cafe") : value;
  }
  if (Array.isArray(value)) return value.map((item) => normalizeNativeBody(item, lang));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalizeNativeBody(v, lang)]));
  }
  return value;
}

// Everything an edition may state, as numbers and links: the dossier, the menu
// entry, the venue facts, the offers and the date. The editor prompt rounds the
// review count down to hundreds, so that rounding is allowed too.
export function briefAllowed({ facts = [], dish = {}, site = {}, promos = [], date = "" }) {
  const reviews = Number(site.reviewCount) || 0;
  return allowedFrom(
    [(facts || []).join("\n"), dish.title, dish.price, fullPrice(dish.price ?? ""), dish.desc, venueFacts(site), promos.map((p) => `${p.tag} ${p.title}`).join("\n"), date],
    [Number(String(date).slice(0, 4)), Number(String(date).slice(8, 10)), ...(reviews ? [Math.floor(reviews / 100) * 100, Math.floor(reviews / 1000) * 1000] : [])],
  );
}

// The gate every edition passes, written or edited: the house rules of its
// language plus the brief. An edition that states a number or a link the brief
// lacks is rejected the same way as one with a long dash.
export function editionCheck({ lang, dish, allowed }) {
  const prices = pricesOf(dish.price);
  return (body) => [
    ...validate({ [lang]: body }, [lang], dish.title),
    ...factIssues(body, lang, allowed, { prices }),
  ];
}

const anglesFor = (usedAngles, lang) => (Array.isArray(usedAngles) ? usedAngles : usedAngles?.[lang] || []);

const WRITER = {
  ru: "Ты русскоязычный гастрономический автор. Ты пишешь самостоятельную статью с нуля по брифу с фактами. Перевода в этой работе нет: других языковых версий ты не видишь. Факты из брифа ты не меняешь и новых не добавляешь.",
  id: "Kamu penulis kuliner berbahasa Indonesia. You write your own Bahasa Indonesia article from a fact brief. There is no translation in this job and you never see the other editions. You never change a fact from the brief and never add one.",
};
const EDITOR = {
  en: "You are the editor of a food column. You edit an English article so it reads as written by a person who knows food, not by a machine. You never change a fact, a price or the number of sections, and you add no new number or link.",
  ru: "Ты русскоязычный редактор колонки о еде. Ты правишь чужую статью так, чтобы она читалась как живой русский текст, написанный человеком. Факты, цены и число разделов не меняешь, новых чисел и ссылок не добавляешь.",
  id: "Kamu editor kolom kuliner berbahasa Indonesia. You edit a native article so it reads as natural Bahasa Indonesia written by a person. You never change a fact, a price or the number of sections, and you add no new number or link.",
};

// The fact brief: one call, before any edition. Every writer receives the same
// dossier, so no edition is the original of another.
async function writeBrief({ dish, site, promos, date, usedAngles, key, slug }) {
  if (opts.verbose) log("    brief");
  const brief = await chat({
    key,
    messages: [
      { role: "system", content: "You are the research editor of a food column. You prepare fact briefs for writers in three languages: accurate, atomic, checkable claims. You never write prose and never invent anything about the venue." },
      { role: "user", content: briefPrompt({ dish, site, promos, date, usedAngles: anglesFor(usedAngles, "en") }) },
    ],
    jsonSchema: briefSchema(),
    maxTokens: 8000,
    stage: "brief", slug, date,
  });
  const leak = brief.sourceFacts.find((f) => /json|schema|prompt|instruction/i.test(f));
  if (leak) throw new Error(`brief leaked writing instructions into a fact: "${leak}"`);
  return brief;
}

// One edition, written from the brief by a writer of that language. A rejected
// edition gets one retry that is shown its own previous JSON and the issues.
async function writeEdition({ facts, dish, site, promos, lang, key, date, slug, usedAngles, check }) {
  const angles = anglesFor(usedAngles, lang);
  return validatedEdition({
    label: `${lang.toUpperCase()} ${dish.title}`,
    onRetry: (issues) => log(`    retry ${lang} only: ${issues.join("; ")}`),
    check,
    write: async (feedback, previous) => normalizeNativeBody(await chat({
      key,
      messages: lang === "en"
        ? [
          { role: "system", content: systemPrompt() },
          { role: "user", content: userPrompt({ dish, site, promos, facts, usedAngles: angles, date }) + qualityFeedback(feedback, previous) },
        ]
        : [
          { role: "system", content: WRITER[lang] },
          { role: "user", content: nativePrompt({ facts, dish, site, promos, lang, date, usedAngles: angles }) + qualityFeedback(feedback, previous) },
        ],
      jsonSchema: { name: `signa_story_${lang}`, strict: true, schema: bodySchema() },
      // The limit is headroom, not a bill. One ID rewrite spent 13.8k including
      // hidden reasoning and was charged despite ending incomplete at 12k.
      maxTokens: 16000,
      stage: `write:${lang}`, slug, date,
    }), lang),
  });
}

async function editLang(body, dish, lang, key, bill = {}, site = {}) {
  return normalizeNativeBody(await chat({
    key,
    messages: [
      { role: "system", content: EDITOR[lang] || EDITOR.en },
      { role: "user", content: editorPrompt({ body, dish, lang, site }) },
    ],
    jsonSchema: { name: `signa_story_${lang}`, strict: true, schema: bodySchema() },
    maxTokens: 16000,
    // Not edit:<lang> - that name belongs to the 2026-09 translation editor
    // the ledger and admin keep as "legacy".
    stage: `polish:${lang}`, slug: bill.slug ?? null, date: bill.date ?? null,
  }), lang);
}

// The accepted edition, polished once by an editor of its language when the
// edit passes the same gate (house rules and brief); otherwise the edition as
// it was written.
async function polishLang(body, dish, lang, key, bill = {}, site = {}, check = (b) => validate({ [lang]: b }, [lang], dish.title)) {
  if (opts.noEdit) return body;
  // A paid request with an unknown result blocks every further call; do not
  // spend one on prose when it would only be refused.
  if (pendingResponse() || stopping) { warn(`${lang} editor skipped: a paid request has an unknown result`); return body; }
  if (opts.verbose) log(`    ${lang} editor`);
  return polishedEdition({
    body,
    edit: (b) => editLang(b, dish, lang, key, bill, site),
    check,
    onReject: (issues) => warn(`${lang} editor result discarded, written edition kept: ${issues.join("; ")}`),
  });
}

/**
 * One post, every language written separately (04.12.2026).
 *
 *   brief -> write:<lang> for each language -> polish:<lang> for each -> gate
 *
 * Until now English was written first and its dossier fed the other two, so
 * English stayed the original and Russian read like its echo. Now the brief
 * comes first and English is one writer among three. Every edition passes the
 * same gate: its language's house rules plus the brief (story-facts.mjs), so
 * prices, years, hours and links agree across languages.
 *
 * `facts` - an existing post's dossier (--addlang, --edit-only): no new brief.
 */
export async function generate({ dish, site, promos, usedAngles, date, key, langs = opts.langs, facts = null, slug = null, draft = null }) {
  let data = draft?.data || {};

  if (facts?.length) {
    data.sourceFacts = facts;
  } else if (data.sourceFacts?.length) {
    log("    reuse accepted brief (no paid call)");
  } else {
    const brief = await writeBrief({ dish, site, promos, date, usedAngles, key, slug });
    data = { ...data, slug: brief.slug, tags: brief.tags, sourceFacts: brief.sourceFacts };
    draft?.save(data);
  }
  const allowed = briefAllowed({ facts: data.sourceFacts, dish, site, promos, date });

  const fresh = [];
  for (const lang of langs) {
    const check = editionCheck({ lang, dish, allowed });
    if (data[lang] && !check(data[lang]).length) {
      log(`    reuse accepted ${lang} draft (no paid call)`);
      continue;
    }
    if (opts.verbose) log(`    ${lang} writer`);
    data[lang] = await writeEdition({ facts: data.sourceFacts, dish, site, promos, lang, key, date, slug, usedAngles, check });
    fresh.push(lang);
    draft?.save(data);
  }
  // Editor passes only after every language is accepted and saved. An editor
  // call that fails, even one leaving a paid request with an unknown result,
  // can then cost the polish but never the post, and never spends cap room a
  // writer still needs. Reused drafts are not edited again: after a failed run
  // an accepted language may ship without the editor - `--polish` fixes that
  // for one call per language.
  for (const lang of fresh) {
    data[lang] = await polishLang(data[lang], dish, lang, key, { slug, date }, site, editionCheck({ lang, dish, allowed }));
    draft?.save(data);
  }
  return data;
}

// Read completed, already billed responses for an explicitly requested recovery.
// No create endpoint is called here and existing usage is not booked twice.
export async function recoverBilledDraft({ key, dish, date, draft, site, promos, usedAngles }, rows = loadCosts().runs) {
  const data = { ...draft.data };
  const billed = async (stage, expected) => {
    const row = rows.slice().reverse().find((r) => r.responseId && r.slug === slugify(dish.title) && r.postDate === date && r.stage === stage);
    if (!row) return null;
    const job = await api(key, `/responses/${row.responseId}`);
    if (job.error || job._httpStatus !== 200 || job.status !== "completed") {
      throw new Error(`cannot read billed ${stage} response; recovery stopped before any new paid call`);
    }
    const inputs = await api(key, `/responses/${row.responseId}/input_items?limit=100`);
    if (inputs.error || inputs._httpStatus !== 200 || !Array.isArray(inputs.data) || inputs.has_more) {
      throw new Error(`cannot verify billed ${stage} input context; recovery stopped`);
    }
    const prompts = inputs.data.filter((x) => x.role === "user").map((x) => (x.content || []).map((c) => c.text || "").join(""));
    if (prompts.length !== 1 || !(prompts[0] === expected || prompts[0].startsWith(expected + "\n\nPREVIOUS ATTEMPT WAS REJECTED."))) {
      throw new Error(`billed ${stage} context differs from current facts; recovery stopped`);
    }
    const text = job.output_text || (job.output || []).flatMap((x) => x.content || []).filter((x) => x.type === "output_text").map((x) => x.text).join("");
    return JSON.parse(text);
  };

  if (!data.sourceFacts?.length) {
    const brief = await billed("brief", briefPrompt({ dish, site, promos, date, usedAngles: anglesFor(usedAngles, "en") }));
    if (brief?.sourceFacts?.length) {
      Object.assign(data, { slug: brief.slug, tags: brief.tags, sourceFacts: brief.sourceFacts });
      log("    recovered already-paid brief (no paid call)");
    }
  }
  if (data.sourceFacts?.length) {
    const allowed = briefAllowed({ facts: data.sourceFacts, dish, site, promos, date });
    for (const lang of LANGS) {
      if (data[lang]) continue;
      const angles = anglesFor(usedAngles, lang);
      const expected = lang === "en"
        ? userPrompt({ dish, site, promos, facts: data.sourceFacts, usedAngles: angles, date })
        : nativePrompt({ facts: data.sourceFacts, dish, site, promos, lang, date, usedAngles: angles });
      const value = await billed(`write:${lang}`, expected);
      if (!value) continue;
      const body = normalizeNativeBody(value, lang);
      if (editionCheck({ lang, dish, allowed })(body).length) continue;
      data[lang] = body;
      log(`    recovered already-paid ${lang} response (no paid call)`);
    }
  }
  draft.data = data; draft.save(data);
}

// ---------- validation ----------
const wordsOf = (b) => [b.lead, ...b.blocks.flatMap((x) => [x.h, ...x.p])].join(" ").split(/\s+/).filter(Boolean).length;

// Russian declines: "для семейного кафе" carries the search term as well as
// "семейное кафе" does. On 24.12.2026 the literal match rejected a sound RU
// Vanilla Milkshake twice and the post for 31.12 was not written. Kept here,
// not in story-prompt.mjs: that file's hash is part of the draft fingerprint.
const INFLECTED = { "семейное кафе": /(?<![а-яё])семейн(?:ое|ого|ому|ым|ом)\s+кафе(?![а-яё])/ };
const hasTerm = (low, term) => INFLECTED[term]?.test(low) ?? low.includes(term);

export function validate(post, langs = opts.langs, menuName = post.dish?.name) {
  const issues = [];
  for (const lang of langs) {
    const b = post[lang];
    const tag = lang.toUpperCase();
    if (!b) { issues.push(`${tag}: missing`); continue; }

    const blob = [b.lead, ...b.blocks.flatMap((x) => [x.h, ...x.p]), ...b.faq.flatMap((f) => [f.q, f.a])].join(" ");
    const low = blob.toLowerCase();
    const publicText = [b.title, b.seoTitle, b.description, b.coverAlt, blob, ...(b.facts || []).flat()].join(" ");
    if (/артикул факта|json_schema|sourceFacts|требования промпта|выполнение промпта/i.test(publicText)) {
      issues.push(`${tag}: internal writing instructions leaked into public content`);
    }

    const geoHits = GEO[lang].filter((g) => low.includes(g.toLowerCase()));
    if (geoHits.length < 3) issues.push(`${tag}: only ${geoHits.length} place names`);

    // The names people actually search for must all be present...
    const primeMiss = GEO_PRIMARY[lang].filter((g) => !low.includes(g.toLowerCase()));
    if (primeMiss.length) issues.push(`${tag}: primary places missing: ${primeMiss.join(", ")}`);

    // ...and the address must not crowd them out. Kampial has almost no search
    // volume, so a title or description spent on it is a wasted slot.
    const headline = `${b.title} ${b.seoTitle || ""} ${b.description}`.toLowerCase();
    const isBali = (g) => /^(bali|бали)$/i.test(g);
    const inHead = GEO_SECONDARY[lang].filter((g) => headline.includes(g.toLowerCase()) && !isBali(g));
    if (inHead.length) issues.push(`${tag}: "${inHead.join(", ")}" in the title or description - use ${GEO_PRIMARY[lang][0]} there`);

    // The postal address ("Jl. Raya Kampial, Benoa, Nusa Dua") is a fact, not a
    // keyword: it does not count against the side-district cap. On 26.11.2026
    // the draft for 03.12 was rejected twice at "4 mentions, cap is 3".
    const lowNoAddr = low.replace(/jl\.?\s*raya\s+kampial,?\s*benoa/, "jl. raya"); // first copy only
    const secondaryCount = GEO_SECONDARY[lang]
      .filter((g) => !isBali(g))
      .reduce((n, g) => n + (lowNoAddr.match(new RegExp(g.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length, 0);
    if (secondaryCount > 3) issues.push(`${tag}: ${secondaryCount} mentions of the side districts, cap is 3`);

    const posMiss = POSITIONING[lang].filter((t) => !hasTerm(low, t.toLowerCase()));
    if (posMiss.length) issues.push(`${tag}: positioning terms missing: ${posMiss.join(", ")}`);

    const w = wordsOf(b);
    if (w < 450) issues.push(`${tag}: body only ${w} words`);
    if (b.description.length > 165) issues.push(`${tag}: description ${b.description.length} chars (max 165)`);
    if (b.seoTitle.length > 62) issues.push(`${tag}: seoTitle ${b.seoTitle.length} chars (max 62)`);
    if (/[—–]/.test(blob)) issues.push(`${tag}: long dash, house style is "-"`);
    if (/!/.test(blob)) issues.push(`${tag}: exclamation mark`);
    if (!b.faq.some((f) => GEO[lang].some((g) => f.q.toLowerCase().includes(g.toLowerCase())))) {
      issues.push(`${tag}: no FAQ question mentions a place`);
    }

    // Machine-written tells that survive the prompt often enough to check for.
    const opening = repeatedSentenceOpening(b.blocks, lang);
    if (opening) issues.push(`${tag}: 3 sentences in a row start with "${opening}"`);
    const paraLens = b.blocks.flatMap((x) => x.p).map((p) => p.split(/\s+/).length);
    if (paraLens.length > 3 && Math.max(...paraLens) - Math.min(...paraLens) < 12) {
      issues.push(`${tag}: every paragraph is the same length (${Math.min(...paraLens)}-${Math.max(...paraLens)} words), reads machine-made`);
    }

    if (lang === "ru") {
      const LABELS = /^(breakfast|lunch|dinner|pizza|pasta|main|mains|drinks|dessert|popular|veg|vegan|chef|chef's|new|hot|special)$/i;
      const prose = blob
        .replace(/https?:\/\/\S+/g, " ")
        .replace(/\S+@\S+/g, " ")
        .replace(/@?signa\.cafe/gi, " ")
        .replace(/\bSigna Cafe\b/gi, " ");
      const latin = [...new Set((prose.match(/[A-Za-z][A-Za-z'-]{2,}/g) || []).filter((w) => LABELS.test(w) || /^[a-z]/.test(w)))];
      if (latin.length) issues.push(`RU: english words in russian prose: ${latin.slice(0, 6).join(", ")}`);
      if (/\b\d+\s*k\b/i.test(blob)) issues.push('RU: menu-shorthand price ("93k"), spell it out');
      for (const dead of RU_DEAD) {
        const exact = new RegExp(`(?<![а-яё])${dead.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![а-яё])`, "i");
        if (exact.test(blob)) issues.push(`RU: dead construction "${dead}"`);
      }
      const cringe = RU_CRINGE.filter((phrase) => low.includes(phrase));
      if (cringe.length) issues.push(`RU: pseudo-literary filler: ${cringe.join(", ")}`);
    }
    if (lang === "id") {
      if (b.blocks.some((x) => /^\s*\d+[.)]/.test(x.h))) {
        issues.push("ID: numbered section headings read like an outline");
      }
      let idText = [b.description, blob]
        .join(" ")
        .replace(/https?:\/\/\S+/g, " ")
        .replace(/\S+@\S+/g, " ");
      // Exact multi-word menu names are proper labels, not untranslated prose.
      // "Big Breakfast" must stay orderable by its real menu name; a generic
      // "breakfast" elsewhere still fails the Indonesian-language gate.
      if (menuName && menuName.trim().split(/\s+/).length > 1) {
        const label = menuName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        idText = idText.replace(new RegExp(`(?<![a-z])${label}(?![a-z])`, "gi"), " ");
      }
      const copiedEnglish = [
        "cream sauce", "grilled chicken", "broccoli", "red onion", "soft-spicy",
        "sesame seeds", "homemade", "cottage cheese", "fresh cheese", "pancakes",
        "free coffee", "breakfast", "lunch", "early dinner", "late dinner", "last order",
      ].filter((term) => new RegExp(`(?<![a-z])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "i").test(idText));
      if (copiedEnglish.length) issues.push(`ID: untranslated English menu copy: ${copiedEnglish.join(", ")}`);
    }
  }

  for (const a of langs) for (const b of langs) {
    if (a < b && post[a] && post[b] && post[a].lead === post[b].lead) issues.push(`${a.toUpperCase()} lead identical to ${b.toUpperCase()}`);
  }
  return issues;
}

function writeStore(store) {
  store.posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  store.version = new Date().toISOString().slice(0, 10).replace(/-/g, "") + "a";
  fs.writeFileSync(STORIES, JSON.stringify(store, null, 2) + "\n");
}

// ---------- main ----------
async function main() {
  // 05.09.2026: one day on gpt-5.5-pro cost $96.69 - the entire day's bill for
  // the account, and it ran the balance negative before anyone could look at
  // it. The model is a foot-gun, so it now has a safety on it.
  if (/-pro\b/.test(opts.model) && !opts.allowPro) {
    console.error(`refusing to run on "${opts.model}".

  measured 05.09.2026, from the account's own usage export:
    gpt-5.5-pro   26 calls   $96.69    $3.72 a call   20 224 output tokens a call
    gpt-5.5       14 calls    $1.64    $0.12 a call    3 526 output tokens a call

  Pro is 6x the token price and writes 6x the tokens, half of them reasoning
  that never reaches the article. A 52-post year costs ~$1450 on pro, ~$21 on
  gpt-5.5. If a single post is genuinely worth $3.72, say so:

    node tools/story-gen.mjs --model ${opts.model} --allow-pro
`);
    process.exit(1);
  }

  const content = readJson(CONTENT);
  const store = readJson(STORIES);
  const key = apiKey();
  const pending = pendingResponse();
  if (pending && !opts.dryRun) {
    if (!pending.id) throw new Error("previous paid request has an unknown result; new calls blocked, inspect OpenAI before retrying");
    if (!await abandon(key, pending.id, pending)) throw new Error("previous paid response could not be accounted; new calls blocked");
    clearPending(pending.requestId);
  }
  const site = content.site;
  const promos = content.promos || [];
  const cat = catalog();

  log(`model ${opts.model} | langs ${opts.langs.join("+")} | catalog ${cat.length} dishes (${cat[0]?.source})`);
  log(`caps: $${opts.dailyCap}/day  $${opts.monthlyCap}/month  $${opts.budget}/run | spent: $${spentOn().toFixed(2)} today, $${spentInMonth(undefined, opts.capSince).toFixed(2)} this month (counted since ${opts.capSince})`);

  // --fix-geo: move the title, seoTitle, description and lead off the street
  // address and onto the districts people search for. Only those four short
  // fields are touched, so this costs a few hundred output tokens per post
  // instead of regenerating text nobody complained about.
  if (opts.fixGeo) {
    const targets = store.posts.filter((p) => !opts.slug || p.slug === opts.slug);
    if (!targets.length) { console.error(`no post at slug "${opts.slug}"`); process.exit(1); }

    for (const post of targets) {
      const langs = LANGS.filter((l) => post[l]);
      const off = langs.filter((l) => {
        const head = `${post[l].title} ${post[l].seoTitle || ""} ${post[l].description} ${post[l].lead}`.toLowerCase();
        return GEO_SECONDARY[l].some((g) => !/bali/i.test(g) && head.includes(g.toLowerCase()));
      });
      if (!off.length) { log(`  ${post.slug} - already anchored correctly`); continue; }

      log(`  ${post.slug} (${off.join("+")})`);
      if (opts.dryRun) continue;
      try {
        const fixed = await chat({
          key,
          messages: [
            // One call touches several languages, so it carries their contracts.
            { role: "system", content: [systemPrompt(), ...off.filter((l) => LANGUAGE_CONTRACT[l]).map((l) => LANGUAGE_CONTRACT[l])].join("\n\n") },
            { role: "user", content: geoFixPrompt(post, off) },
          ],
          jsonSchema: { ...geoFixSchema(off), strict: true },
          // A pro model burns 8-13k tokens on reasoning before it writes a word,
          // and an "incomplete" response is billed in full. The cap costs nothing
          // when unused, so keep it well clear of that floor.
          maxTokens: 8000,
          stage: "fix-geo", slug: post.slug, date: post.date,
        });
        for (const l of off) Object.assign(post[l], fixed[l]);
        writeStore(store);
        for (const l of off) log(`    ${l}: ${post[l].title}`);
      } catch (e) {
        warn(`${post.slug}: ${e.message}`);
        if (pendingResponse() || stopping) throw e;
      }
    }
    log(opts.dryRun ? "--dry-run: nothing written" : "done");
    return;
  }

  // --edit-only <lang>: discard one existing edition and write it again from
  // the post's own brief (sourceFacts), then one editor pass. The new edition
  // must pass the same gate as a new post, or the live text stays.
  if (opts.editOnly) {
    const lang = opts.editOnly;
    const targets = store.posts.filter((p) => p[lang] && (!opts.slug || p.slug === opts.slug));
    if (!targets.length) { console.error(`no post has "${lang}"${opts.slug ? ` at slug "${opts.slug}"` : ""}`); process.exit(1); }
    log(`rewriting "${lang}" from the brief on ${targets.length} post(s)`);

    for (const post of targets) {
      const dish = dishFor(post, cat);
      log(`  ${post.date} ${post.slug}`);
      if (opts.dryRun) continue;
      try {
        const facts = factDossier(post.en, post.sourceFacts);
        const data = await generate({
          dish, site, promos, usedAngles: anglesOf(store.posts.filter((p) => p !== post)), date: post.date, key,
          langs: [lang], facts, slug: post.slug,
        });
        post[lang] = data[lang];
        if (!post.sourceFacts?.length) post.sourceFacts = facts;
      } catch (e) {
        warn(`rewrite failed, existing edition kept: ${e.message}`);
        if (pendingResponse() || stopping) throw e;
        continue;
      }
      writeStore(store);
    }
    log(opts.dryRun ? "--dry-run: nothing written" : `done, ${targets.length} post(s) rewritten`);
    return;
  }

  // --polish: one editor pass over existing editions (every language in --langs).
  if (has("polish") && !opts.polish) { console.error("--polish needs a slug or all"); process.exit(1); }
  if (opts.polish) {
    const targets = store.posts.filter((p) => opts.polish === "all" || p.slug === opts.polish);
    if (!targets.length) { console.error(`no post at slug "${opts.polish}"`); process.exit(1); }
    const langs = opts.langs;
    log(`editor pass over ${langs.join("+")} on ${targets.length} post(s)`);
    let changed = 0;
    for (const post of targets) {
      let postChanged = false;
      for (const lang of langs.filter((l) => post[l])) {
        log(`  ${post.date} ${post.slug} ${lang}`);
        if (opts.dryRun) continue;
        const before = post[lang];
        const dish = dishFor(post, cat);
        // A published edition may already state figures its dossier lacks (hand
        // edits of 26.11). The editor may keep them, never add new ones.
        const allowed = briefAllowed({ facts: [...factDossier(post.en, post.sourceFacts), editionText(before)], dish, site, promos, date: post.date });
        const after = await polishLang(before, dish, lang, key, { slug: post.slug, date: post.date }, site, editionCheck({ lang, dish, allowed }));
        if (after !== before) { post[lang] = after; changed++; postChanged = true; log(`    ${lang} polished`); }
        if (pendingResponse() || stopping) break;
      }
      // Saved per post, like --fix-geo: an interrupted run keeps what it paid for.
      if (postChanged && !opts.dryRun) {
        const today = baliDate();
        if (post.date <= today) post.updated = today;
        writeStore(store);
      }
      if (pendingResponse() || stopping) {
        throw new Error("a paid editor request has an unknown result; polished editions are saved - check OpenAI before the next run");
      }
    }
    log(opts.dryRun ? "--dry-run: nothing written" : `done, ${changed} edition(s) polished`);
    return;
  }

  // --addlang: fill a language that existing posts do not have yet.
  if (opts.addlang) {
    const lang = opts.addlang;
    const targets = store.posts.filter((p) => !p[lang] && (!opts.slug || p.slug === opts.slug));
    if (!targets.length) { log(`every post already has "${lang}"`); return; }
    log(`adding "${lang}" to ${targets.length} post(s)`);

    for (const post of targets) {
      const dish = dishFor(post, cat);
      log(`  ${post.date} ${post.slug}`);
      if (opts.dryRun) continue;
      const data = await generate({
        dish, site, promos, usedAngles: [], date: post.date, key,
        langs: [lang], facts: factDossier(post.en, post.sourceFacts), slug: post.slug,
      });
      const candidate = data[lang];
      const issues = validate({ ...post, [lang]: candidate }, [lang]);
      if (issues.length) {
        issues.forEach((i) => warn(i));
        throw new Error(`${lang} quality gate rejected ${post.slug}; missing edition was not published`);
      }
      post[lang] = candidate;
      writeStore(store);
    }
    log(opts.dryRun ? "--dry-run: nothing written" : `done, ${targets.length} post(s) updated`);
    return;
  }

  // --rewrite: regenerate one existing post, keeping its slot and dish.
  if (opts.rewrite) {
    const idx = store.posts.findIndex((p) => p.slug === opts.rewrite);
    if (idx === -1) { console.error(`no post with slug "${opts.rewrite}"`); process.exit(1); }
    const old = store.posts[idx];
    const dish = dishFor(old, cat, { livePrice: true });

    log(`rewriting ${old.slug} (${old.date}) - ${dish.title}`);
    if (opts.dryRun) { log("--dry-run: nothing generated or written"); return; }
    let cover = old.cover;
    if (dish.source === "syrve" && !opts.noPhoto) {
      if (!dish.imageUrl) throw new Error(`no Syrve photo for ${dish.title}; rewrite cancelled before paid generation`);
      // A rewrite must get a new URL. Deploy skips assets already live (HEAD
      // 200), and og-images keeps existing JPEGs. Reusing a filename would
      // leave both the page cover and social card stale after a photo change.
      const photo = await fetchDishPhoto(dish.imageUrl, `${old.slug}-${crypto.randomUUID().slice(0, 8)}`);
      cover = photo.file;
      log(`    photo ${photo.dims} ${photo.kb}kb -> ${photo.file}`);
    }
    if (!cover || cover === "assets/photo-breakfast.webp" || !fs.existsSync(path.join(ROOT, cover))) {
      throw new Error(`no verified dish photo for ${dish.title}; rewrite cancelled before paid generation`);
    }
    const data = await generate({ dish, site, promos, usedAngles: anglesOf(store.posts.filter((p) => p !== old)), date: old.date, key, slug: old.slug });
    const post = { ...old, cover, updated: iso(new Date()), tags: data.tags, sourceFacts: data.sourceFacts };
    for (const l of opts.langs) if (data[l]) post[l] = data[l];
    const issues = validate(post);
    if (issues.length) {
      issues.forEach((i) => warn(i));
      throw new Error(`quality gate rejected rewrite of ${old.slug}; existing live post was kept`);
    }
    if (!opts.dryRun) { store.posts[idx] = post; writeStore(store); log(`  written -> ${old.slug}`); }
    return;
  }

  // --- batch generation ---
  const results = [];
  for (let n = 0; n < opts.count; n++) {
    const used = usedKeys(store.posts);
    const pool = cat.filter((d) => !isUsed(d, used));
    if (!pool.length) {
      console.error("every dish already has a post - refresh data/syrve-menu.json or widen SKIP_CATEGORIES");
      process.exit(results.length ? 0 : 2);
    }

    let date;
    if (opts.date) date = n === 0 ? opts.date : shiftDays(results[n - 1].date, opts.back ? -7 : 7);
    else date = nextStoryDate(store.posts);

    let dish;
    if (opts.dish && n === 0) {
      dish = cat.find((d) => d.key === opts.dish || norm(d.title) === norm(opts.dish))
          || cat.find((d) => norm(d.title).includes(norm(opts.dish)));
      if (!dish) { console.error(`dish "${opts.dish}" not found`); process.exit(1); }
      if (isUsed(dish, used)) {
        throw new Error(`dish "${dish.title}" already has a post; choose an unused dish`);
      }
    } else {
      dish = draftedDish(date, pool) || pool[Math.floor(Math.random() * pool.length)];
    }

    log(`[${n + 1}/${opts.count}] ${date}  ${dish.title}  ${dish.price}  (${pool.length} dishes left)`);

    // A dry run answers "what would you write next" - it must not spend money
    // finding out. Everything above this line is free; everything below calls
    // the model. Push a stub so the dish registry and the date both advance and
    // --count 3 plans three different dishes on three different Thursdays; the
    // store is never written in this mode, so the stub costs nothing.
    if (opts.dryRun) {
      store.posts.unshift({ slug: slugify(dish.title), date, cover: dish.img || null,
                            dish: { name: dish.title, syrveId: dish.key }, en: { title: dish.title } });
      continue;
    }

    // A real dish photograph is a publication requirement, not decoration.
    // Check it before the paid model calls: a CDN error must not leave a paid
    // article with an unrelated generic breakfast photo (as happened on 24 Sep).
    let cover = dish.img || null;
    if (!opts.noPhoto && dish.imageUrl) {
      const photoSlug = `${slugify(dish.title)}-${String(dish.key).slice(0, 8)}`;
      const photo = await fetchDishPhoto(dish.imageUrl, photoSlug);
      cover = photo.file;
      log(`    photo ${photo.dims} ${photo.kb}kb -> ${photo.file}`);
    }
    if (!cover || !fs.existsSync(path.join(ROOT, cover))) {
      throw new Error(`no verified photo for ${dish.title}; nothing generated or published`);
    }
    if (dish.source === "syrve" && !cover.startsWith("assets/stories/")) {
      throw new Error(`Syrve dish ${dish.title} has no menu-specific photo; nothing generated or published`);
    }

    const draft = openDraft({ dish, site, promos, date, rules: crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, "tools/story-prompt.mjs"))).digest("hex") });
    if (opts.recoverBilled) await recoverBilledDraft({ key, dish, date, draft, site, promos, usedAngles: anglesOf(store.posts) });
    const data = await generate({ dish, site, promos, usedAngles: anglesOf(store.posts), date, key, slug: slugify(dish.title), draft });
    const issues = validate(data, opts.langs, dish.title);
    if (issues.length) {
      issues.forEach((i) => warn(i));
      throw new Error(`quality gate rejected ${dish.title}; nothing was published`);
    }

    let slug = data.slug && /^[a-z0-9-]+$/.test(data.slug) ? data.slug.replace(/-\d{4}-\d{2}-\d{2}$/, "") : slugify(dish.title);
    if (store.posts.some((p) => p.slug === slug)) slug = `${slug}-${date.slice(5).replace("-", "")}`;

    const post = {
      slug, date, cover,
      dish: {
        name: dish.title, price: dish.price, menuUrl: site.orderUrl,
        ...(dish.source === "syrve" ? { syrveId: dish.key, syrveCategory: dish.cat } : { menuId: Number(String(dish.key).replace("menu:", "")) }),
      },
      tags: data.tags,
      sourceFacts: data.sourceFacts,
    };
    for (const l of opts.langs) if (data[l]) post[l] = data[l];

    store.posts.push(post);
    results.push(post);
    log(`    ok  /stories/${slug}  (${opts.langs.filter((l) => post[l]).map((l) => `${wordsOf(post[l])}w ${l}`).join(" / ")})`);
    if (!opts.dryRun) { writeStore(store); draft.remove(); }
  }

  if (opts.dryRun) { log("\n--dry-run: nothing written"); return; }
  log(`\nwritten ${results.length} post(s) -> data/stories.json (${store.posts.length} total)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let release;
  try { release = lockGenerator(); } catch (e) { console.error("FAILED:", e.message); process.exitCode = 1; }
  if (release) {
    for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, async () => {
      stopping = true;
      const pending = pendingResponse();
      if (pending?.id && await abandon(apiKey(), pending.id, pending)) clearPending(pending.requestId);
      release();
      process.exit(1);
    });
    main().catch((e) => { console.error("FAILED:", e.message); process.exitCode = 1; }).finally(release);
  }
}
