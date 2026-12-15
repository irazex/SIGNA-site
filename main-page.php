<?php
/**
 * The four public pages share their existing React templates. The server
 * writes the first HTML in the URL's language before React takes over.
 */
require __DIR__ . '/lib/stories.php';

$requestedPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$path = $requestedPath === '/index.html' ? '/' : $requestedPath;
if (!isset(ST_MAIN_PAGES[$path])) {
    http_response_code(404);
    exit;
}

$requestedLang = $_GET['lang'] ?? null;
$lang = in_array($requestedLang, ST_LANGS, true) ? $requestedLang : 'en';
if ($requestedPath !== $path || ($requestedLang !== null && $lang === 'en')) {
    $query = $_GET;
    unset($query['lang']);
    if ($lang !== 'en') $query = ['lang' => $lang] + $query;
    $suffix = http_build_query($query, '', '&', PHP_QUERY_RFC3986);
    header('Location: ' . ST_BASE . $path . ($suffix === '' ? '' : '?' . $suffix), true, 301);
    exit;
}

$pages = [
    '/' => [
        'image' => 'photo-breakfast.jpg',
        'type' => 'WebPage',
        'en' => ['Signa Cafe in Nusa Dua | Coffee and All-Day Breakfast',
            'Breakfast all day, coffee, pizza and pasta at our family-run cafe in Nusa Dua. Open every day with free parking and Wi-Fi.'],
        'ru' => ['Signa Cafe в Нуса Дуа | Кофе и завтраки весь день',
            'Семейное кафе в Нуса Дуа. Готовим завтраки весь день, печём пиццу и варим кофе. Есть бесплатная парковка и Wi-Fi.'],
        'id' => ['Signa Cafe Nusa Dua | Kopi dan Sarapan Sepanjang Hari',
            'Mau sarapan siang atau mampir untuk minum kopi? Di Signa Cafe Nusa Dua, sarapan tersedia sepanjang hari. Ada pizza, pasta, dan parkir gratis.'],
    ],
    '/menu.html' => [
        'image' => 'photo-breakfast.jpg',
        'type' => 'WebPage',
        'en' => ['Signa Cafe Menu | Breakfast, Pizza and Coffee in Nusa Dua',
            'See what’s on the menu at Signa Cafe in Nusa Dua, from syrniki and coffee to pizza and pasta. Get current prices and order online.'],
        'ru' => ['Меню Signa Cafe в Нуса Дуа | Завтраки, пицца и кофе',
            'В меню Signa Cafe есть сырники, пицца, паста и кофе. Посмотрите блюда с фотографиями и ценами или оформите заказ онлайн.'],
        'id' => ['Menu Signa Cafe Nusa Dua | Sarapan, Pizza, dan Kopi',
            'Lihat menu Signa Cafe Nusa Dua, dari sarapan dan kopi sampai pizza dan pasta. Foto, harga terbaru, dan pemesanan ada di menu online.'],
    ],
    '/about.html' => [
        'image' => 'hero-interior.jpg',
        'type' => 'AboutPage',
        'en' => ['About Signa Cafe | A Family-Run Cafe in Nusa Dua',
            'Take a look inside Signa Cafe, a family-run cafe in Nusa Dua with room to meet friends, set up a laptop or sit down for dinner.'],
        'ru' => ['О Signa Cafe | Семейное кафе в Нуса Дуа',
            'Посмотрите, как выглядит Signa Cafe. У нас можно поработать за ноутбуком, встретиться с друзьями или прийти на ужин. Кафе открыто с 2024 года.'],
        'id' => ['Tentang Signa Cafe | Kafe Keluarga di Nusa Dua',
            'Kenali Signa Cafe, kafe keluarga di Nusa Dua yang buka sejak 2024. Bisa mampir untuk kerja dengan laptop, bertemu teman, atau makan malam.'],
    ],
    '/visit.html' => [
        'image' => 'hero-interior.jpg',
        'type' => 'ContactPage',
        'en' => ['Visit Signa Cafe in Nusa Dua | Map, Hours and WhatsApp',
            'Find Signa Cafe in Benoa, Nusa Dua. Get directions, check our opening hours and contact the cafe by phone or WhatsApp. Parking is free.'],
        'ru' => ['Как найти Signa Cafe в Нуса Дуа | Карта, часы и WhatsApp',
            'Адрес и часы работы Signa Cafe в Нуса Дуа. Проложите маршрут до кафе в Беноа или напишите нам в WhatsApp. Парковка бесплатная.'],
        'id' => ['Lokasi Signa Cafe Nusa Dua | Jam Buka, Peta, dan WhatsApp',
            'Cari rute ke Signa Cafe di Benoa, Nusa Dua. Cek jam buka, hubungi kami lewat telepon atau WhatsApp, dan gunakan parkir gratis di lokasi.'],
    ],
];

$labels = [
    'en' => ['Language', 'Open daily', 'Last orders', 'Pizza from', 'View menu and order', 'Directions', 'Inside Signa Cafe', 'Menu picks and prices', 'Frequently asked questions'],
    'ru' => ['Язык', 'Открыто каждый день', 'Последний заказ', 'Пицца с', 'Посмотреть меню и заказать', 'Проложить маршрут', 'Зал Signa Cafe', 'Блюда и цены', 'Частые вопросы'],
    'id' => ['Bahasa', 'Buka setiap hari', 'Pesanan terakhir', 'Pizza mulai pukul', 'Lihat menu dan pesan', 'Petunjuk arah', 'Ruang makan Signa Cafe', 'Pilihan menu dan harga', 'Pertanyaan umum'],
];
[$languageLabel, $openLabel, $lastOrderLabel, $pizzaLabel, $orderLabel, $mapLabel, $imageAlt, $menuLabel, $faqLabel] = $labels[$lang];
$page = $pages[$path];
[$title, $description] = $page[$lang];
$canonical = st_page_url($path, $lang, true);
$image = ST_BASE . '/assets/og/' . $page['image'];
$site = st_site();
$content = st_content();
$menu = $content['menu'] ?? [];
$faq = $content['faq'] ?? [];
$phone = preg_replace('/\D/', '', $site['phone']);
$map = 'https://www.google.com/maps/dir/?api=1&destination=' . rawurlencode('Signa Cafe, ' . $site['addressFull']);
$restaurantId = ST_BASE . '/#restaurant';
$nav = ['/' => 'nav_home', '/menu.html' => 'nav_menu', '/pizza' => 'nav_pizza', '/about.html' => 'nav_about', '/visit.html' => 'nav_visit'];

$schema = [
    '@context' => 'https://schema.org',
    '@graph' => [
        [
            '@type' => $page['type'],
            '@id' => $canonical . '#webpage',
            'url' => $canonical,
            'name' => $title,
            'description' => $description,
            'inLanguage' => $lang,
            'mainEntity' => ['@id' => $restaurantId],
        ],
        [
            '@type' => 'Restaurant',
            '@id' => $restaurantId,
            'name' => 'Signa Cafe',
            'url' => ST_BASE . '/',
            'image' => [ST_BASE . '/assets/photo-breakfast.webp', ST_BASE . '/assets/hero-interior.webp'],
            'logo' => ST_BASE . '/assets/logo-dotted-sigma.png',
            'telephone' => '+' . $phone,
            'email' => $site['email'],
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => 'Jl. Dharmawangsa, Jl. Raya Kampial',
                'addressLocality' => 'Benoa, Nusa Dua',
                'addressRegion' => 'Bali',
                'postalCode' => '80361',
                'addressCountry' => 'ID',
            ],
            'geo' => ['@type' => 'GeoCoordinates', 'latitude' => -8.817627, 'longitude' => 115.190137],
            'openingHoursSpecification' => [
                '@type' => 'OpeningHoursSpecification',
                'dayOfWeek' => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                'opens' => $site['hoursOpen'],
                'closes' => $site['hoursClose'],
            ],
            'hasMenu' => $site['orderUrl'],
            'priceRange' => '$$',
            'sameAs' => [$site['instagramUrl'], 'https://g.page/r/CZpcFedoGOxKEAE'],
        ],
    ],
];

ob_start();
?>
<title><?= e($title) ?></title>
<meta name="description" content="<?= e($description) ?>">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="<?= e($canonical) ?>">
<?php foreach (ST_LANGS as $otherLang): ?>
<link rel="alternate" hreflang="<?= e($otherLang) ?>" href="<?= e(st_page_url($path, $otherLang, true)) ?>">
<?php endforeach; ?>
<link rel="alternate" hreflang="x-default" href="<?= e(st_page_url($path, 'en', true)) ?>">
<link rel="alternate" type="application/rss+xml" title="Signa Cafe Stories" href="<?= e(st_feed_url($lang)) ?>">
<meta property="og:type" content="website">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($description) ?>">
<meta property="og:url" content="<?= e($canonical) ?>">
<meta property="og:image" content="<?= e($image) ?>">
<meta property="og:site_name" content="Signa Cafe">
<meta property="og:locale" content="<?= e(str_replace('-', '_', st_locale($lang))) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($title) ?>">
<meta name="twitter:description" content="<?= e($description) ?>">
<meta name="twitter:image" content="<?= e($image) ?>">
<script type="application/ld+json"><?= json_encode($schema, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
<?php
$head = ob_get_clean();

function main_page_field(array $row, string $field, string $lang): string {
    $localized = $lang === 'en' ? null : ($row[$field . '_' . $lang] ?? null);
    if (is_string($localized) && $localized !== '') return $localized;
    $value = $row[$field] ?? '';
    return is_string($value) || is_numeric($value) ? (string)$value : '';
}

ob_start();
?>
<div id="root">
  <main style="max-width:52rem;margin:2rem auto;padding:1.25rem;background:var(--paper,#fff9ee)">
    <nav aria-label="<?= e($languageLabel) ?>">
      <?php foreach (['en' => 'English', 'ru' => 'Русский', 'id' => 'Bahasa Indonesia'] as $otherLang => $languageName): ?>
        <a href="<?= e(st_page_url($path, $otherLang)) ?>" hreflang="<?= e($otherLang) ?>" lang="<?= e($otherLang) ?>"<?= $otherLang === $lang ? ' aria-current="page"' : '' ?>><?= e($languageName) ?></a>
      <?php endforeach; ?>
    </nav>
    <h1><?= e($title) ?></h1>
    <p><?= e($description) ?></p>
    <?php if ($path === '/about.html'): ?>
      <img src="/assets/og/hero-interior.jpg" width="1200" height="630" alt="<?= e($imageAlt) ?>" style="max-width:100%;height:auto" loading="lazy">
    <?php endif; ?>
    <p><?= e($site['addressFull']) ?></p>
    <p><?= e($openLabel) ?> <?= e($site['hoursOpen']) ?>–<?= e($site['hoursClose']) ?>.
      <?= e($lastOrderLabel) ?> <?= e($site['lastOrder']) ?>. <?= e($pizzaLabel) ?> <?= e($site['pizzaFrom']) ?>.</p>
    <ul>
      <li><a href="<?= e($site['orderUrl']) ?>"><?= e($orderLabel) ?></a></li>
      <li><a href="<?= e($map) ?>"><?= e($mapLabel) ?></a></li>
      <li><a href="tel:+<?= e($phone) ?>"><?= e($site['phone']) ?></a> · <a href="https://wa.me/<?= e($phone) ?>">WhatsApp</a></li>
    </ul>
    <?php if ($path === '/menu.html'): ?>
      <?php if (is_array($menu) && $menu !== []): ?>
        <h2><?= e($menuLabel) ?></h2>
        <dl>
          <?php foreach ($menu as $row): ?>
            <?php if (!is_array($row)) continue; ?>
            <?php $price = main_page_field($row, 'price', $lang); ?>
            <dt><?= e(main_page_field($row, 'title', $lang)) ?></dt>
            <dd><?= e(main_page_field($row, 'desc', $lang)) ?><?= $price === '' ? '' : ' ' . e($price) . ' IDR' ?></dd>
          <?php endforeach; ?>
        </dl>
      <?php endif; ?>
      <ul>
        <?php foreach (st_load()['posts'] as $post): ?>
          <?php if (!in_array($post['slug'], ['syrniki-cottage-cheese-pancakes', 'margherita-pizza-history', 'big-breakfast-nusa-dua-signa-cafe'], true) || !st_has($post, $lang)) continue; ?>
          <li><a href="<?= e(st_url($post['slug'], $lang, false)) ?>"><?= e($post[$lang]['title']) ?></a></li>
        <?php endforeach; ?>
      </ul>
    <?php endif; ?>
    <?php if ($path === '/visit.html' && is_array($faq) && $faq !== []): ?>
      <h2><?= e($faqLabel) ?></h2>
      <dl>
        <?php foreach ($faq as $row): ?>
          <?php if (!is_array($row)) continue; ?>
          <dt><?= e(main_page_field($row, 'q', $lang)) ?></dt>
          <dd><?= e(main_page_field($row, 'a', $lang)) ?></dd>
        <?php endforeach; ?>
      </dl>
    <?php endif; ?>
    <nav>
      <?php foreach ($nav as $link => $label): ?>
        <a href="<?= e(st_page_url($link, $lang)) ?>"><?= e(st_t($label, $lang)) ?></a>
      <?php endforeach; ?>
      <a href="<?= e(st_url(null, $lang, false)) ?>"><?= e(st_t('nav_stories', $lang)) ?></a>
    </nav>
  </main>
</div>
<?php st_other_language_pages($lang); ?>
<?php
$body = ob_get_clean();

function main_page_insert(string $html, string $part, string $content): string {
    $begin = '<!-- MAIN-' . $part . ':BEGIN -->';
    $end = '<!-- MAIN-' . $part . ':END -->';
    $start = strpos($html, $begin);
    $stop = $start === false ? false : strpos($html, $end, $start);
    if ($stop === false) throw new RuntimeException('Missing main page template markers: ' . $part);
    return substr_replace($html, $content, $start, $stop + strlen($end) - $start);
}

$template = file_get_contents(__DIR__ . '/' . ST_MAIN_PAGES[$path]);
$html = main_page_insert($template, 'META', $head);
$html = main_page_insert($html, 'BODY', $body);
header('Content-Type: text/html; charset=utf-8');
header('Content-Language: ' . $lang);
header('Cache-Control: no-cache, must-revalidate');
echo str_replace('<html lang="en">', '<html lang="' . $lang . '">', $html);
