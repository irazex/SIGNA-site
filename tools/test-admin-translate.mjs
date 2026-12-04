// The admin's "Translate via GPT" carries the writing rules of its target
// language (owner's rule «Тексты.md», 04.12.2026), and the house rules stay
// ahead of them. Runs without a browser, a key or the network:
//
//   node --test tools/test-admin-translate.mjs
//
// admin.jsx is compiled by Babel in the browser, so the prompt pieces are cut
// out of its AST and evaluated here; admin.php's inline script is rendered by
// the PHP CLI from lib/writing-rules.php.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const Babel = require('@babel/standalone');

const HEADINGS = {
  ru: '# Writing rules: Russian',
  id: '# Writing rules: Indonesian',
  en: '# Writing rules: English',
  any: '# Writing rules: a language without its own edition',
};

function inlineScript() {
  return execFileSync('php', ['-r', 'require "lib/writing-rules.php"; echo signa_writing_rules_script();'], {
    cwd: ROOT, encoding: 'utf8',
  });
}

function inlinedRules() {
  const script = inlineScript();
  const m = script.match(/^<script>window\.SIGNA_WRITING_RULES = (.*);<\/script>$/s);
  assert.ok(m, 'admin.php inline script has the expected shape');
  return JSON.parse(m[1]);
}

function promptPieces() {
  const src = fs.readFileSync(path.join(ROOT, 'src/admin.jsx'), 'utf8');
  const { ast } = Babel.transform(src, { ast: true, code: false, presets: ['react'], filename: 'admin.jsx' });
  const wanted = new Set(['LANG_NAMES', 'TRANSLATION_SYSTEM_PROMPT', 'translationSystemPrompt']);
  const parts = [];
  for (const node of ast.program.body) {
    const names = node.type === 'FunctionDeclaration' ? [node.id.name]
      : node.type === 'VariableDeclaration' ? node.declarations.map((d) => d.id.name) : [];
    if (names.some((n) => wanted.has(n))) parts.push(src.slice(node.start, node.end));
  }
  assert.equal(parts.length, wanted.size, 'admin.jsx still declares the three prompt pieces at top level');
  return (rules) => {
    const ctx = vm.createContext({ window: { SIGNA_WRITING_RULES: rules } });
    vm.runInContext(`${parts.join('\n')}\nthis.build = translationSystemPrompt;`, ctx);
    return ctx.build;
  };
}

test('admin.php inlines the RU and ID blocks and nothing else', () => {
  const rules = inlinedRules();
  assert.deepEqual(Object.keys(rules).sort(), ['id', 'ru']);
  for (const lang of ['ru', 'id']) {
    assert.equal(rules[lang], fs.readFileSync(path.join(ROOT, `lib/writing-rules/${lang}.md`), 'utf8'));
    assert.ok(rules[lang].startsWith(HEADINGS[lang]), lang);
  }
  // JSON_HEX_TAG: no raw "<" can close the inline <script> early.
  assert.ok(!inlineScript().slice('<script>'.length, -'</script>'.length).includes('<'));
});

test('admin.php renders the rules before admin.jsx', () => {
  const page = fs.readFileSync(path.join(ROOT, 'admin.php'), 'utf8');
  const rules = page.indexOf('signa_writing_rules_script()');
  const jsx = page.indexOf('admin.php?asset=jsx');
  assert.ok(rules > 0 && jsx > rules);
  assert.ok(page.indexOf("require_once __DIR__ . '/lib/writing-rules.php'") > page.indexOf('auth_require_page()'));
});

test('each target language gets its own block, house rules first and winning', () => {
  const build = promptPieces()(inlinedRules());
  for (const [lang, other] of [['ru', 'id'], ['id', 'ru']]) {
    const prompt = build(lang);
    assert.ok(prompt.includes(HEADINGS[lang]), lang);
    assert.ok(!prompt.includes(HEADINGS[other]), `${lang} prompt carries no ${other} block`);
    assert.ok(!prompt.includes('{lang_name}'));
    const house = prompt.indexOf('Prices like "93k"');
    const wins = prompt.indexOf('the house rules win');
    const block = prompt.indexOf(HEADINGS[lang]);
    assert.ok(house >= 0 && house < wins && wins < block, `${lang}: house rules, precedence line, then the block`);
    assert.ok(prompt.includes('only the short hyphen "-"'));
  }
  // Same prefix for every batch of a language: nothing per request in the system prompt.
  assert.equal(build('ru'), build('ru'));
});

test('missing rules stop the run before any request', () => {
  const build = promptPieces()({});
  assert.throws(() => build('ru'), /Writing rules for RU are missing/);
});
