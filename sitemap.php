<?php
/** Dynamic map of canonical public pages and published Stories. */
require __DIR__ . '/lib/stories.php';

function sitemap_entry(string $url, array $alternates, ?string $lastmod): void {
    ?>
  <url>
    <loc><?= e($url) ?></loc>
<?php if ($lastmod): ?>
    <lastmod><?= e($lastmod) ?></lastmod>
<?php endif; ?>
<?php foreach ($alternates as $lang => $alt): ?>
    <xhtml:link rel="alternate" hreflang="<?= e($lang) ?>" href="<?= e($alt) ?>" />
<?php endforeach; ?>
  </url>
<?php
}

$posts = st_load()['posts'];
header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<?php
$mainUpdated = max(filemtime(__DIR__ . '/main-page.php'), filemtime(__DIR__ . '/content.json'));
foreach (ST_MAIN_PAGES as $path => $template) {
    $alts = [];
    foreach (ST_LANGS as $lang) $alts[$lang] = st_page_url($path, $lang, true);
    $alts['x-default'] = $alts['en'];
    $updated = gmdate(DATE_W3C, max($mainUpdated, filemtime(__DIR__ . '/' . $template)));
    foreach (ST_LANGS as $lang) sitemap_entry($alts[$lang], $alts, $updated);
}

// /pizza is its own PHP page (pizza.php), built from src/pizza/ into lib/pizza/.
$alts = [];
foreach (ST_LANGS as $lang) $alts[$lang] = st_page_url('/pizza', $lang, true);
$alts['x-default'] = $alts['en'];
$updated = gmdate(DATE_W3C, max(filemtime(__DIR__ . '/pizza.php'), filemtime(__DIR__ . '/lib/pizza/meta.json')));
foreach (ST_LANGS as $lang) sitemap_entry($alts[$lang], $alts, $updated);

$indexAlts = [];
foreach (ST_LANGS as $lang) $indexAlts[$lang] = st_url(null, $lang);
$indexAlts['x-default'] = $indexAlts['en'];
foreach (ST_LANGS as $lang) {
    $dates = [];
    foreach ($posts as $post) if (st_has($post, $lang)) $dates[] = $post['updated'] ?? $post['date'];
    sitemap_entry($indexAlts[$lang], $indexAlts, $dates ? max($dates) : null);
}

foreach ($posts as $post) {
    $alts = [];
    foreach (ST_LANGS as $lang) if (st_has($post, $lang)) $alts[$lang] = st_url($post['slug'], $lang);
    if (isset($alts['en'])) $alts['x-default'] = $alts['en'];
    foreach (ST_LANGS as $lang) {
        if (isset($alts[$lang])) sitemap_entry($alts[$lang], $alts, $post['updated'] ?? $post['date']);
    }
}
?>
</urlset>
