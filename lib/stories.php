<?php
/**
 * lib/stories.php — shared rendering helpers for the Stories section.
 *
 * WHY THIS IS PHP AND NOT REACT
 * The rest of signa.cafe is React + Babel transpiled in the browser. That is
 * fine for humans and survivable for Googlebot (it runs JS), but AI crawlers —
 * GPTBot, ClaudeBot, PerplexityBot, CCBot, Amazonbot — do NOT execute
 * JavaScript. They fetch raw HTML. A React page gives them an empty
 * <div id="root">. Since the entire point of this section is SEO + being
 * quoted by AI assistants, every story is rendered server-side into plain
 * HTML that is complete on first byte.
 *
 * Data source: /data/stories.json (hand-edited or via /admin -> Stories).
 * No build step: change the JSON, upload it, the site is updated.
 */

if (!defined('SIGNA_STORIES')) define('SIGNA_STORIES', 1);

const ST_BASE   = 'https://signa.cafe';
const ST_LANGS  = ['en', 'ru', 'id'];
const ST_MAIN_PAGES = [
    '/' => 'index.html',
    '/menu.html' => 'menu.html',
    '/about.html' => 'about.html',
    '/visit.html' => 'visit.html',
];
const ST_WPM    = 180; // reading speed used for the "N min read" label
const ST_GTM    = 'GTM-WN7NK7GD'; // Google Tag Manager container (GA4 lives inside it)

// ---------- data ----------

function st_load(): array {
    $path = __DIR__ . '/../data/stories.json';
    if (!is_readable($path)) return ['version' => '0', 'posts' => []];
    $raw = file_get_contents($path);
    $data = json_decode($raw, true);
    if (!is_array($data) || empty($data['posts'])) return ['version' => '0', 'posts' => []];
    // Newest first. An incomplete manual draft must never appear in an index,
    // feed or sitemap, even if someone uploads JSON without running --check.
    $today = date('Y-m-d');
    $data['posts'] = array_values(array_filter($data['posts'], function ($p) use ($today) {
        $cover = (string)($p['cover'] ?? '');
        return !empty($p['slug']) && !empty($p['date']) && $p['date'] <= $today
            && strpos($cover, 'assets/') === 0
            && $cover !== 'assets/photo-breakfast.webp'
            && is_file(__DIR__ . '/../' . $cover);
    }));
    usort($data['posts'], fn($a, $b) => strcmp($b['date'], $a['date']));
    return $data;
}

function st_feed_url(string $lang): string {
    return ST_BASE . '/feed.xml' . ($lang === 'en' ? '' : '?lang=' . $lang);
}

/** BCP 47 language tags for RSS. Open Graph uses an underscore instead. */
function st_locale(string $lang): string {
    return ['en' => 'en-US', 'ru' => 'ru-RU', 'id' => 'id-ID'][$lang];
}

function st_find(array $posts, string $slug): ?array {
    foreach ($posts as $p) if ($p['slug'] === $slug) return $p;
    return null;
}

/**
 * A post that got renamed keeps its old address working. The old slug moves
 * into the post's `aliases` array and story.php 301s from it, so a URL that
 * was already indexed, shared or pinged to IndexNow never becomes a 404.
 * Renames stay data in stories.json instead of piling up in .htaccess.
 */
function st_find_alias(array $posts, string $slug): ?array {
    foreach ($posts as $p) {
        if (!empty($p['aliases']) && in_array($slug, (array)$p['aliases'], true)) return $p;
    }
    return null;
}

/** The public content shared with the React pages. */
function st_content(): array {
    static $content = null;
    if ($content !== null) return $content;
    $raw = @file_get_contents(__DIR__ . '/../content.json');
    if ($raw === false) {
        error_log('SIGNA: could not read content.json');
        return $content = [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) error_log('SIGNA: invalid content.json');
    return $content = is_array($data) ? $data : [];
}

/** Site-wide facts (phone, hours, address) reused from the React site's content.json. */
function st_site(): array {
    static $site = null;
    if ($site !== null) return $site;
    $defaults = [
        'phone' => '+62 896 540 27190', 'email' => 'mail@signa.cafe',
        'addressFull' => 'Jl. Dharmawangsa, Jl. Raya Kampial, Benoa, Nusa Dua, Bali 80361',
        'hoursOpen' => '08:00', 'hoursClose' => '23:00',
        'lastOrder' => '22:30', 'pizzaFrom' => '14:00',
        'orderUrl' => 'https://signa.dishi.rest/',
        'instagramUrl' => 'https://www.instagram.com/signa.cafe/',
        'rating' => '4.7', 'reviewCount' => '1426',
    ];
    $facts = st_content()['site'] ?? [];
    return $site = is_array($facts) ? array_merge($defaults, $facts) : $defaults;
}

// ---------- language ----------

function st_lang(): string {
    $l = strtolower((string)($_GET['lang'] ?? 'en'));
    return in_array($l, ST_LANGS, true) ? $l : 'en';
}

/** Per-post body in the requested language, falling back to English. */
function st_body(array $post, string $lang): array {
    if (!empty($post[$lang]) && is_array($post[$lang])) return $post[$lang];
    return $post['en'] ?? [];
}

function st_has(array $post, string $lang): bool {
    return !empty($post[$lang]['title']);
}

// ---------- urls ----------

function st_url(?string $slug = null, string $lang = 'en', bool $absolute = true): string {
    $p = '/stories' . ($lang !== 'en' && in_array($lang, ST_LANGS, true) ? '/' . $lang : '') . ($slug ? '/' . $slug : '');
    return $absolute ? ST_BASE . $p : $p;
}

function st_page_url(string $path, string $lang, bool $absolute = false): string {
    return ($absolute ? ST_BASE : '') . $path . ($lang === 'en' ? '' : '?lang=' . $lang);
}

// ---------- text ----------

/**
 * Social scrapers want JPEG. Telegram's Bot API rejects WebP outright and a few
 * crawlers still skip it, so og:image points at the JPEG twin built by
 * tools/og-images.mjs. Falls back to the original if the twin is missing.
 */
function st_og(string $img): string {
    $rel = preg_replace('#^' . preg_quote(ST_BASE, '#') . '/#', '', $img);
    $jpg = 'assets/og/' . preg_replace('#\.[a-z0-9]+$#i', '.jpg', basename($rel));
    return is_file(__DIR__ . '/../' . $jpg) ? ST_BASE . '/' . $jpg : $img;
}

function e($s): string {
    // Keywords arrive as an array from the generator and as a string from
    // hand-written posts. Flatten rather than let PHP stringify an array.
    if (is_array($s)) $s = implode(', ', $s);
    return htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function st_plain(array $b): string {
    $out = (string)($b['lead'] ?? '');
    foreach (($b['blocks'] ?? []) as $blk) {
        $out .= ' ' . ($blk['h'] ?? '');
        foreach (($blk['p'] ?? []) as $p) $out .= ' ' . $p;
    }
    return trim(preg_replace('/\s+/u', ' ', $out));
}

function st_read_min(array $b): int {
    $words = preg_match_all('/[\p{L}\p{N}]+/u', st_plain($b));
    return max(1, (int)round($words / ST_WPM));
}

function st_date(string $iso, string $lang): string {
    $ts = strtotime($iso);
    if ($lang === 'ru') {
        $m = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
        return (int)date('j', $ts) . ' ' . $m[(int)date('n', $ts) - 1] . ' ' . date('Y', $ts);
    }
    if ($lang === 'id') {
        $m = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        return (int)date('j', $ts) . ' ' . $m[(int)date('n', $ts) - 1] . ' ' . date('Y', $ts);
    }
    return date('j F Y', $ts);
}

function st_t(string $key, string $lang): string {
    static $S = [
        'en' => [
            'nav_home' => 'Home', 'nav_menu' => 'Menu', 'nav_pizza' => 'Pizza', 'nav_about' => 'Place',
            'nav_visit' => 'Visit', 'nav_stories' => 'Stories',
            'nav_other_languages' => 'Site pages in other languages',
            'cta_order' => 'Order →',
            'section' => 'Stories', 'kicker' => 'One dish, one story, every week',
            'index_title_a' => 'ONE DISH,', 'index_title_b' => 'ONE STORY.',
            'subscribe' => 'Subscribe by RSS', 'subscribe_note' => 'New dish every Thursday.',
            'index_sub' => 'Every week we take one thing off the Signa menu and write down where it actually comes from - the history, the argument about the recipe, and what it takes to cook it in Nusa Dua.',
            'read' => 'min read', 'read_more' => 'Read the story',
            'facts' => 'The short version', 'faq' => 'Questions people ask',
            'more' => 'More stories', 'back' => 'All stories',
            'order_h' => 'Order it, or come and sit with it',
            'order_p' => 'Signa Cafe is on Jl. Raya Kampial in Benoa, Nusa Dua - ten minutes from Ungasan, fifteen from Jimbaran. Open 08:00 to 23:00, every day.',
            'order_cta' => 'SEE THE FULL MENU', 'visit_cta' => 'FIND US',
            'published' => 'Published', 'updated' => 'Updated',
            'empty' => 'The first story is being written. Check back next week.',
            'lang_label' => 'English', 'on_menu' => 'on the menu', 'other_lang' => 'Read in another language',
        ],
        'ru' => [
            'nav_home' => 'Главная', 'nav_menu' => 'Меню', 'nav_pizza' => 'Пицца', 'nav_about' => 'О нас',
            'nav_visit' => 'Визит', 'nav_stories' => 'Истории',
            'nav_other_languages' => 'Страницы сайта на других языках',
            'cta_order' => 'Заказать →',
            'section' => 'Истории', 'kicker' => 'Одно блюдо, одна история, каждую неделю',
            'index_title_a' => 'ОДНО БЛЮДО,', 'index_title_b' => 'ОДНА ИСТОРИЯ.',
            'subscribe' => 'Подписаться по RSS', 'subscribe_note' => 'Новое блюдо каждый четверг.',
            'index_sub' => 'Каждую неделю берём одну позицию из меню Signa и разбираемся, откуда она взялась на самом деле: история, спор о рецепте и что нужно, чтобы приготовить это в Нуса Дуа.',
            'read' => 'мин чтения', 'read_more' => 'Читать историю',
            'facts' => 'Коротко', 'faq' => 'Частые вопросы',
            'more' => 'Другие истории', 'back' => 'Все истории',
            'order_h' => 'Закажите или приходите пробовать',
            'order_p' => 'Signa Cafe на Jl. Raya Kampial в Беноа, Нуса Дуа - десять минут от Унгасана, пятнадцать от Джимбарана. Открыто с 08:00 до 23:00, каждый день.',
            'order_cta' => 'СМОТРЕТЬ ВСЁ МЕНЮ', 'visit_cta' => 'КАК НАС НАЙТИ',
            'published' => 'Опубликовано', 'updated' => 'Обновлено',
            'empty' => 'Первая история пишется. Загляните на следующей неделе.',
            'lang_label' => 'Русский', 'on_menu' => 'в меню', 'other_lang' => 'Читать на другом языке',
        ],
        'id' => [
            'nav_home' => 'Beranda', 'nav_menu' => 'Menu', 'nav_pizza' => 'Pizza', 'nav_about' => 'Tentang',
            'nav_visit' => 'Kunjungi', 'nav_stories' => 'Cerita',
            'nav_other_languages' => 'Halaman situs dalam bahasa lain',
            'cta_order' => 'Pesan →',
            'section' => 'Cerita', 'kicker' => 'Satu hidangan, satu cerita, setiap minggu',
            'index_title_a' => 'SATU HIDANGAN,', 'index_title_b' => 'SATU CERITA.',
            'subscribe' => 'Berlangganan RSS', 'subscribe_note' => 'Hidangan baru setiap Kamis.',
            'index_sub' => 'Setiap minggu kami mengambil satu hidangan dari menu Signa dan menelusuri asal usulnya: sejarahnya, perdebatan soal resepnya, dan apa yang dibutuhkan untuk memasaknya di Nusa Dua.',
            'read' => 'menit baca', 'read_more' => 'Baca ceritanya',
            'facts' => 'Ringkasnya', 'faq' => 'Pertanyaan yang sering muncul',
            'more' => 'Cerita lainnya', 'back' => 'Semua cerita',
            'order_h' => 'Pesan sekarang, atau datang dan duduk bersamanya',
            'order_p' => 'Signa Cafe ada di Jl. Raya Kampial, Benoa, Nusa Dua - sepuluh menit dari Ungasan, lima belas menit dari Jimbaran. Buka 08:00 sampai 23:00, setiap hari.',
            'order_cta' => 'LIHAT MENU LENGKAP', 'visit_cta' => 'TEMUKAN KAMI',
            'published' => 'Diterbitkan', 'updated' => 'Diperbarui',
            'empty' => 'Cerita pertama sedang ditulis. Kembali lagi minggu depan.',
            'lang_label' => 'Bahasa Indonesia', 'on_menu' => 'ada di menu', 'other_lang' => 'Baca dalam bahasa lain',
        ],
    ];
    return $S[$lang][$key] ?? $S['en'][$key] ?? $key;
}

// ---------- chrome ----------

/**
 * Google Tag Manager. The same two blocks the static pages carry inline, but
 * here they live in one place so the container id is not copied per page.
 * st_gtm_body() must be the first thing after <body>, that is where the
 * <noscript> fallback belongs.
 */
function st_gtm_head(): void {
    ?>
<!-- Google Tag Manager, deferred (09.10.2026): GTM + GA4 weigh ~314 KB and used to
     compete with the first screen on a slow phone. The container now starts after the
     page has loaded, on the first tap/scroll/key, or after 5 s - whichever comes first.
     Cost, accepted by the owner: visits that end within ~2 s are not counted. -->
<script>(function(w,d,i){w.dataLayer=w.dataLayer||[];var on=0,ev=["pointerdown","touchstart","keydown","scroll"];
function go(){if(on)return;on=1;ev.forEach(function(e){w.removeEventListener(e,go,true)});
w.dataLayer.push({"gtm.start":new Date().getTime(),event:"gtm.js"});
var j=d.createElement("script");j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+i;d.head.appendChild(j)}
ev.forEach(function(e){w.addEventListener(e,go,{capture:true,passive:true})});
w.addEventListener("load",function(){w.requestIdleCallback?w.requestIdleCallback(go,{timeout:1500}):setTimeout(go,1)});
setTimeout(go,5000)})(window,document,"<?= ST_GTM ?>");</script>
<!-- End Google Tag Manager -->
<?php
}

function st_gtm_body(): void {
    ?>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=<?= ST_GTM ?>"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
<?php
}

/**
 * <head> for a stories page. Everything an indexer needs is here in raw HTML:
 * title, description, keywords, canonical, one hreflang per available
 * language, OG/Twitter, geo.
 */
function st_head(array $o): void {
    $lang = $o['lang'] ?? 'en';
    // $o['alts'] is lang => absolute url for every language this page exists in.
    $alts = $o['alts'] ?? [];
    ?>
<!doctype html>
<html lang="<?= e($lang) ?>">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<?php st_gtm_head(); ?>
<title><?= e($o['title']) ?></title>
<meta name="description" content="<?= e($o['description']) ?>" />
<?php if (!empty($o['keywords'])): ?>
<meta name="keywords" content="<?= e($o['keywords']) ?>" />
<?php endif; ?>
<meta name="author" content="Signa Cafe" />
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="canonical" href="<?= e($o['canonical']) ?>" />
<link rel="icon" href="/assets/star.png" type="image/png" />
<link rel="apple-touch-icon" href="/assets/star.png" />
<link rel="alternate" type="application/rss+xml" title="Signa Cafe - Stories" href="<?= e(st_feed_url($lang)) ?>" />
<link rel="alternate" hreflang="<?= e($lang) ?>" href="<?= e($o['canonical']) ?>" />
<?php foreach ($alts as $l => $u): if ($l === $lang) continue; ?>
<link rel="alternate" hreflang="<?= e($l) ?>" href="<?= e($u) ?>" />
<?php endforeach; ?>
<link rel="alternate" hreflang="x-default" href="<?= e($o['xdefault'] ?? $o['canonical']) ?>" />
<meta property="og:type" content="<?= e($o['ogType'] ?? 'website') ?>" />
<meta property="og:site_name" content="Signa Cafe" />
<meta property="og:title" content="<?= e($o['title']) ?>" />
<meta property="og:description" content="<?= e($o['description']) ?>" />
<meta property="og:url" content="<?= e($o['canonical']) ?>" />
<meta property="og:image" content="<?= e(st_og($o['image'] ?? ST_BASE . '/assets/photo-breakfast.webp')) ?>" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:locale" content="<?= e(str_replace('-', '_', st_locale($lang))) ?>" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="<?= e($o['title']) ?>" />
<meta name="twitter:description" content="<?= e($o['description']) ?>" />
<meta name="twitter:image" content="<?= e(st_og($o['image'] ?? ST_BASE . '/assets/photo-breakfast.webp')) ?>" />
<meta name="geo.region" content="ID-BA" />
<meta name="geo.placename" content="Nusa Dua, Benoa, Bali" />
<meta name="geo.position" content="-8.817627;115.190137" />
<meta name="ICBM" content="-8.817627, 115.190137" />
<?php foreach (($o['jsonld'] ?? []) as $ld): ?>
<script type="application/ld+json"><?= json_encode($ld, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) ?></script>
<?php endforeach; ?>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Onest:wght@300;400;500;600;700&family=Caveat:wght@500;600;700&family=JetBrains+Mono:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/src/styles.css?v=20261216" />
</head>
<?php
}

/** Header links, in the same order as PAGE_NAV in src/site.jsx. $current gets the underline. */
function st_nav_links(string $lang, string $current): void {
    $links = [
        'home' => [st_page_url('/', $lang), 'nav_home'],
        'menu' => [st_page_url('/menu.html', $lang), 'nav_menu'],
        'pizza' => [st_page_url('/pizza', $lang), 'nav_pizza'],
        'stories' => [st_url(null, $lang, false), 'nav_stories'],
        'about' => [st_page_url('/about.html', $lang), 'nav_about'],
        'visit' => [st_page_url('/visit.html', $lang), 'nav_visit'],
    ];
    foreach ($links as $id => [$href, $key]) {
        echo '      <a href="' . e($href) . '"' . ($id === $current ? ' class="is-current"' : '') . '>' . e(st_t($key, $lang)) . "</a>\n";
    }
}

/** Same markup and classes as the React PageHeader — but plain HTML, no JS needed. */
function st_header(string $lang, array $alts = [], string $current = 'stories'): void {
    $site = st_site();
    ?>
<header class="signa-header">
  <?php /* CSS-only drawer: these pages must work with JavaScript switched off,
           which is the entire point of rendering them on the server. */ ?>
  <input type="checkbox" id="mnav-toggle" class="mnav-toggle" aria-hidden="true" tabindex="-1">
  <div class="signa-header-row">
    <a class="signa-mark" href="<?= e(st_page_url('/', $lang)) ?>">
      <span class="star" aria-hidden="true"></span>
      <span class="name">Signa<span style="color:var(--red)">.</span></span>
    </a>
    <nav>
<?php st_nav_links($lang, $current); ?>
    </nav>
    <?php if ($alts): ?>
    <div class="lang-toggle">
      <?php foreach (ST_LANGS as $l): if ($l !== $lang && empty($alts[$l])) continue; ?>
        <a class="lang-btn <?= $l === $lang ? 'active' : '' ?>"
           href="<?= e($l === $lang ? '#' : $alts[$l]) ?>"
           hreflang="<?= e($l) ?>"<?= $l === $lang ? ' aria-current="true"' : '' ?>><?= e($l) ?></a>
      <?php endforeach; ?>
    </div>
    <?php endif; ?>
    <a class="desk-cta" href="<?= e($site['orderUrl']) ?>" target="_blank" rel="noreferrer"><?= e(st_t('cta_order', $lang)) ?></a>
    <label class="burger" for="mnav-toggle" aria-label="Menu"><span></span></label>
  </div>

  <div class="mobile-nav" id="mobile-nav" hidden>
    <nav>
<?php st_nav_links($lang, $current); ?>
    </nav>
    <a class="mobile-nav-cta" href="<?= e($site['orderUrl']) ?>" target="_blank" rel="noreferrer"><?= e(st_t('cta_order', $lang)) ?></a>
  </div>
</header>
<?php
}

/** Cross-language links to the main sections, available in the original HTML. */
function st_other_language_pages(string $lang): void {
    $pages = [
        '/' => 'nav_home',
        '/menu.html' => 'nav_menu',
        '/about.html' => 'nav_about',
        '/visit.html' => 'nav_visit',
    ];
    ?>
<nav class="site-language-links" aria-label="<?= e(st_t('nav_other_languages', $lang)) ?>">
  <?php foreach (ST_LANGS as $otherLang): ?>
    <?php if ($otherLang === $lang) continue; ?>
    <div lang="<?= e($otherLang) ?>">
      <p><?= e(st_t('lang_label', $otherLang)) ?></p>
      <ul>
        <?php foreach ($pages as $path => $label): ?>
          <li><a href="<?= e(st_page_url($path, $otherLang)) ?>" hreflang="<?= e($otherLang) ?>"><?= e(st_t($label, $otherLang)) ?></a></li>
        <?php endforeach; ?>
      </ul>
    </div>
  <?php endforeach; ?>
</nav>
<?php
}

function st_footer(string $lang): void {
    $site = st_site();
    ?>
<section class="foot-sec story-foot">
  <div class="foot-mark">SIGNA<span class="r">.</span></div>
  <div class="foot-links">
    <a class="foot-row" href="<?= e($site['instagramUrl']) ?>" target="_blank" rel="noreferrer">
      <span class="lbl">Instagram</span><span class="val">@signa.cafe</span></a>
    <a class="foot-row" href="https://wa.me/<?= e(preg_replace('/\D/', '', $site['phone'])) ?>" target="_blank" rel="noreferrer">
      <span class="lbl">WhatsApp</span><span class="val"><?= e($site['phone']) ?></span></a>
    <a class="foot-row" href="mailto:<?= e($site['email']) ?>">
      <span class="lbl">Email</span><span class="val"><?= e($site['email']) ?></span></a>
    <a class="foot-row" href="<?= e($site['orderUrl']) ?>" target="_blank" rel="noreferrer">
      <span class="lbl"><?= $lang === 'ru' ? 'Заказать' : 'Order online' ?></span><span class="val">signa.dishi.rest ↗</span></a>
    <a class="foot-row" href="<?= e(st_page_url('/visit.html', $lang)) ?>">
      <span class="lbl"><?= $lang === 'ru' ? 'Адрес' : 'Address' ?></span><span class="val"><?= e($site['addressFull']) ?></span></a>
    <div class="foot-row">
      <span class="lbl"><?= $lang === 'ru' ? 'Часы' : 'Hours' ?></span>
      <span class="val"><?= e($site['hoursOpen']) ?> — <?= e($site['hoursClose']) ?></span></div>
    <a class="foot-row" href="<?= e(st_feed_url($lang)) ?>">
      <span class="lbl">RSS</span><span class="val">feed.xml ↗</span></a>
  </div>
  <div class="foot-bottom">
    <span>Signa Cafe · <?= $lang === 'ru' ? 'семейное кафе с 2024' : 'family-run since 2024' ?></span>
    <span>Eat. Meet. Create.</span>
  </div>
</section>
<?php
    st_other_language_pages($lang);
}

/**
 * Visitor counter for the PHP pages (Stories, posts, /pizza), the same events the React pages send
 * from src/site.jsx: a page view, then the share of the page scrolled (25, 50, 75, 100 %) once each,
 * and clicks on order, menu and contact links. Goes to /track.php, read in the admin's Analytics tab.
 * Same per-tab session id as the React pages (sessionStorage "signa.sid"), no cookies.
 */
function st_track(string $page, string $lang): void {
    $cfg = json_encode(['page' => $page, 'lang' => $lang], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
    ?>
<script>(function (c) {
  var sid = '', q = [], tm = 0, hit = {}, raf = 0;
  try { sid = sessionStorage.getItem('signa.sid') || ''; if (!sid) { sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); sessionStorage.setItem('signa.sid', sid); } } catch (e) { sid = Math.random().toString(36).slice(2, 12); }
  function flush(beacon) {
    if (!q.length) return;
    var body = JSON.stringify({ events: q }); q = [];
    try {
      if (beacon && navigator.sendBeacon) navigator.sendBeacon('/track.php', new Blob([body], { type: 'application/json' }));
      else fetch('/track.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  function add(ev) { ev.sid = sid; ev.page = c.page; q.push(ev); clearTimeout(tm); if (q.length >= 10) flush(); else tm = setTimeout(flush, 2500); }
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  add({ t: 'pv', v: 2, lang: c.lang, ref: document.referrer || '', vw: window.innerWidth, vh: window.innerHeight, tz: tz, path: location.pathname });
  function depth() {
    var h = document.documentElement.scrollHeight, f = h > 0 ? (window.pageYOffset + window.innerHeight) / h : 1;
    [25, 50, 75, 100].forEach(function (p) { if (!hit[p] && f >= (p === 100 ? 0.98 : p / 100)) { hit[p] = 1; add({ t: 'depth', pct: p }); } });
  }
  window.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(depth); }, { passive: true });
  if (document.readyState === 'complete') depth(); else window.addEventListener('load', depth);
  var LINKS = [[/signa\.dishi\.rest/, 'menu_dishi'], [/^\/menu\.html/, 'page_menu'], [/^\/stories/, 'page_stories'], [/^\/pizza/, 'page_pizza'], [/^\/visit\.html/, 'page_visit'], [/wa\.me/, 'whatsapp_main'], [/instagram\.com/, 'instagram'], [/^mailto:/, 'email']];
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null, h = a ? a.getAttribute('href') : '';
    for (var i = 0; h && i < LINKS.length; i++) if (LINKS[i][0].test(h)) { add({ t: 'click', target: LINKS[i][1] }); return; }
  }, true);
  window.addEventListener('pagehide', function () { flush(true); });
})(<?= $cfg ?>);</script>
<?php
}

/** Closing block on every story: where to eat it, how to order it. Internal links matter for SEO. */
function st_cta(string $lang): void {
    $site = st_site();
    ?>
<section class="story-cta">
  <h2><?= e(st_t('order_h', $lang)) ?></h2>
  <p><?= e(st_t('order_p', $lang)) ?></p>
  <div class="story-cta-row">
    <a class="h-btn red" href="<?= e($site['orderUrl']) ?>" target="_blank" rel="noreferrer"><?= e(st_t('order_cta', $lang)) ?></a>
    <a class="h-btn outline" href="<?= e(st_page_url('/visit.html', $lang)) ?>"><?= e(st_t('visit_cta', $lang)) ?></a>
  </div>
</section>
<?php
}
