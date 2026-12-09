<?php
/**
 * /pizza - how a ball of dough becomes a Margherita, told by scrolling.
 * The body comes from lib/pizza/<lang>.html (tools/build-pizza.mjs builds it from
 * src/pizza/), the header and footer are the same as on /stories. All text is in
 * the HTML, so the page reads fine without JavaScript; js/pizza.js adds the animation.
 * How it works: docs/agents/pizza.md.
 */
require __DIR__ . '/lib/stories.php';

$path = '/pizza';
$requestedPath = parse_url($_SERVER['REQUEST_URI'] ?? $path, PHP_URL_PATH);
$requestedLang = $_GET['lang'] ?? null;
$lang = in_array($requestedLang, ST_LANGS, true) ? $requestedLang : 'en';
// One address per language: /pizza, /pizza?lang=ru, /pizza?lang=id.
if ($requestedPath !== $path || ($requestedLang !== null && $requestedLang !== $lang) || $requestedLang === 'en') {
    header('Location: ' . st_page_url($path, $lang, true), true, 301);
    exit;
}

$meta = json_decode((string)file_get_contents(__DIR__ . '/lib/pizza/meta.json'), true);
$text = $meta['langs'][$lang];
$body = file_get_contents(__DIR__ . '/lib/pizza/' . $lang . '.html');
$canonical = st_page_url($path, $lang, true);
$alts = [];
foreach (ST_LANGS as $l) $alts[$l] = st_page_url($path, $l, true);
$image = ST_BASE . $meta['image'];

$schema = [
    '@context' => 'https://schema.org',
    '@graph' => [
        [
            '@type' => 'WebPage',
            '@id' => $canonical . '#webpage',
            'url' => $canonical,
            'name' => $text['title'],
            'description' => $text['description'],
            'inLanguage' => $lang,
            'primaryImageOfPage' => $image,
            'about' => ['@id' => ST_BASE . $path . '#margherita'],
            'isPartOf' => ['@type' => 'WebSite', 'name' => 'Signa Cafe', 'url' => ST_BASE . '/'],
        ],
        [
            '@type' => 'MenuItem',
            '@id' => ST_BASE . $path . '#margherita',
            'name' => $text['dish'],
            'description' => $text['dishText'],
            'image' => $image,
            'suitableForDiet' => 'https://schema.org/VegetarianDiet',
            'offers' => ['@type' => 'Offer', 'price' => $text['price'], 'priceCurrency' => 'IDR', 'availability' => 'https://schema.org/InStock'],
        ],
    ],
];

header('Content-Type: text/html; charset=utf-8');
header('Content-Language: ' . $lang);
header('Cache-Control: no-cache, must-revalidate');

st_head([
    'lang' => $lang,
    'title' => $text['title'],
    'description' => $text['description'],
    'canonical' => $canonical,
    'xdefault' => $alts['en'],
    'alts' => $alts,
    'image' => $image,
    'jsonld' => [$schema],
]);
?>
<body data-screen-label="pizza">
<?php st_gtm_body(); ?>
<?php st_header($lang, $alts, 'pizza'); ?>
<?= $body ?>
<?php st_footer($lang); ?>
<?php st_track('pizza', $lang); ?>
<script src="<?= e($meta['js']) ?>" defer></script>
</body>
</html>
