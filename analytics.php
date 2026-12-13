<?php
/**
 * analytics.php — reads JSONL event logs and returns aggregated stats.
 *
 * Behind the admin session (lib/auth.php). Admin tab calls this with
 * query: ?days=7&bots=0
 *
 * Returns JSON:
 * {
 *   period_days, include_bots,
 *   page_views, unique_sessions, sessions_human, sessions_bot,
 *   by_day: { "YYYY-MM-DD": count, ... },
 *   top_clicks: { target: count, ... },
 *   lang_split, devices, top_referrers, top_pages,
 *   scroll_depth: { sectionIdx: sessionCount, ... },
 *   page_stats: [{ page, views, sessions, langs, depth_sessions, reach: {25,50,75,100}, avg_depth }, ...],
 *   sample: [...recent events for sanity check...]
 * }
 */

require_once __DIR__ . '/lib/auth.php';
auth_require_api();   // session login, see lib/auth.php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate");

$log_dir = __DIR__ . '/analytics';

$days = max(1, min(180, intval($_GET['days'] ?? 7)));
$include_bots = !empty($_GET['bots']);

$now = time();
$start = $now - $days * 86400;

// Collect events
$events = [];
$files = glob($log_dir . '/*.jsonl') ?: [];
foreach ($files as $f) {
    $date = basename($f, '.jsonl');
    $file_ts = strtotime($date . ' 00:00:00 UTC');
    if ($file_ts === false || $file_ts < $start - 86400) continue;
    $fp = @fopen($f, 'r');
    if (!$fp) continue;
    while (($line = fgets($fp)) !== false) {
        $r = json_decode($line, true);
        if (!is_array($r)) continue;
        if (!$include_bots && !empty($r['bot'])) continue;
        if (($r['ts'] ?? 0) < $start) continue;
        $events[] = $r;
    }
    fclose($fp);
}

// Aggregate
$pv_count = 0;
$human_sids = [];
$bot_sids = [];
$by_day = [];        // YYYY-MM-DD -> count
$clicks = [];        // target -> count
$clicks_by_page = []; // page (home/menu/about/visit) -> [target -> count]
$lang_counts = [];
$devices = ['mobile' => 0, 'tablet' => 0, 'desktop' => 0];
$referrers = [];     // host -> count
$pages = [];         // path -> count
$page_views_by_page = []; // logical page name -> count
$tz_counts = [];     // timezone -> count
$scroll_max_per_sid_page = []; // "$sid|$page" -> max section idx
// Per page: views, sessions and how far down people scrolled. Depth comes from "depth" events
// (25/50/75/100 % of the page, every page since 10.12.2026); only page views marked v >= 2 were
// sent by a counter that reports depth, so only those sessions count towards the reach shares.
$pstat = [];                   // page -> ['views', 'sids' => set, 'dsids' => set, 'langs' => [lang -> n]]
$depth_max = [];               // page -> [sid -> max %]

foreach ($events as $r) {
    $t = $r['t'] ?? '';
    $sid = $r['sid'] ?? '';
    $d = is_array($r['d'] ?? null) ? $r['d'] : [];
    if (empty($r['bot'])) $human_sids[$sid] = true;
    else                  $bot_sids[$sid] = true;

    if ($t === 'pv') {
        $pv_count++;
        $day = gmdate('Y-m-d', $r['ts']);
        $by_day[$day] = ($by_day[$day] ?? 0) + 1;

        $lang = $d['lang'] ?? 'en';
        $lang_counts[$lang] = ($lang_counts[$lang] ?? 0) + 1;

        $vw = intval($d['vw'] ?? 0);
        if ($vw > 0) {
            if ($vw < 768)        $devices['mobile']++;
            elseif ($vw < 1024)   $devices['tablet']++;
            else                  $devices['desktop']++;
        }

        $ref = (string)($d['ref'] ?? '');
        if ($ref) {
            $host = parse_url($ref, PHP_URL_HOST);
            if ($host && stripos($host, 'signa.cafe') === false) {
                $referrers[$host] = ($referrers[$host] ?? 0) + 1;
            }
        }

        $path = (string)($d['path'] ?? '/');
        $pages[$path] = ($pages[$path] ?? 0) + 1;

        // Logical page name (home/menu/about/visit/unknown) — emitted by
        // useSiteAnalytics. Fallback derived from path.
        $page = (string)($d['page'] ?? '');
        if (!$page) {
            if ($path === '/' || $path === '' || $path === '/index.html') $page = 'home';
            elseif (preg_match('~/(menu|about|visit)\.html~', $path, $mm)) $page = $mm[1];
            elseif (preg_match('~^/pizza~', $path)) $page = 'pizza';
            elseif (preg_match('~^/stories~', $path)) $page = 'stories';
            else $page = 'unknown';
        }
        $page_views_by_page[$page] = ($page_views_by_page[$page] ?? 0) + 1;
        $ps = &$pstat[$page];
        $ps['views'] = ($ps['views'] ?? 0) + 1;
        $ps['sids'][$sid] = true;
        if (intval($d['v'] ?? 0) >= 2) $ps['dsids'][$sid] = true;
        $ps['langs'][$lang] = ($ps['langs'][$lang] ?? 0) + 1;
        unset($ps);

        $tz = (string)($d['tz'] ?? '');
        if ($tz) $tz_counts[$tz] = ($tz_counts[$tz] ?? 0) + 1;
    } elseif ($t === 'click') {
        $target = (string)($d['target'] ?? 'unknown');
        $clicks[$target] = ($clicks[$target] ?? 0) + 1;
        $page = (string)($d['page'] ?? 'unknown');
        if (!isset($clicks_by_page[$page])) $clicks_by_page[$page] = [];
        $clicks_by_page[$page][$target] = ($clicks_by_page[$page][$target] ?? 0) + 1;
    } elseif ($t === 'depth') {
        $page = (string)($d['page'] ?? 'unknown');
        $p = intval($d['pct'] ?? 0);
        if (in_array($p, [25, 50, 75, 100], true) && $p > ($depth_max[$page][$sid] ?? 0)) $depth_max[$page][$sid] = $p;
    } elseif ($t === 'scroll') {
        $section = (string)($d['section'] ?? '');
        $page = (string)($d['page'] ?? 'unknown');
        // Section labels like "04_menu" — keep the whole string (sections IDs
        // now come from the live DOM, not a fixed 0–10 list)
        $key = $sid . '|' . $page;
        $prev = $scroll_max_per_sid_page[$key] ?? null;
        // Track BOTH the highest numeric index AND the latest seen section
        // label so the funnel can render real section names.
        $idx = intval(substr($section, 0, 2));
        if (!isset($prev) || $idx > $prev['idx']) {
            $scroll_max_per_sid_page[$key] = ['idx' => $idx, 'section' => $section, 'page' => $page];
        }
    }
}

// Scroll funnel per page: how many SESSIONS reached at least section i
$scroll_funnel_by_page = []; // page -> [section_label -> sessions]
$page_sids = []; // page -> set of sids that emitted at least one scroll event
foreach ($scroll_max_per_sid_page as $rec) {
    $page_sids[$rec['page']][/* sid implied via key */] = true;
}
foreach ($scroll_max_per_sid_page as $key => $rec) {
    list($sid, $page) = explode('|', $key, 2);
    $idx = $rec['idx'];
    $sections_per_page[$page][$idx] = $rec['section'];
    for ($i = 0; $i <= $idx; $i++) {
        $scroll_funnel_by_page[$page][$i] = ($scroll_funnel_by_page[$page][$i] ?? 0) + 1;
    }
}
foreach ($scroll_funnel_by_page as $page => &$row) ksort($row);
unset($row);

// Flat scroll funnel (legacy compat)
$max_section_idx = 0;
foreach ($scroll_max_per_sid_page as $rec) if ($rec['idx'] > $max_section_idx) $max_section_idx = $rec['idx'];
$scroll_funnel = [];
for ($i = 0; $i <= $max_section_idx; $i++) {
    $count = 0;
    foreach ($scroll_max_per_sid_page as $rec) if ($rec['idx'] >= $i) $count++;
    $scroll_funnel[$i] = $count;
}

$page_stats = [];
foreach ($pstat as $page => $ps) {
    $dsids = array_keys($ps['dsids'] ?? []);
    $n = count($dsids);
    $reach = [25 => 0, 50 => 0, 75 => 0, 100 => 0];
    $sum = 0;
    foreach ($dsids as $sid) {
        $m = $depth_max[$page][$sid] ?? 0;   // never reached 25 %: saw the first screen only
        $sum += $m;
        foreach ($reach as $p => $_) if ($m >= $p) $reach[$p]++;
    }
    arsort($ps['langs']);
    $page_stats[] = [
        'page'           => (string)$page,
        'views'          => $ps['views'],
        'sessions'       => count($ps['sids']),
        'langs'          => $ps['langs'],
        'depth_sessions' => $n,
        'reach'          => $reach,
        'avg_depth'      => $n ? round($sum / $n) : null,
    ];
}
usort($page_stats, fn($a, $b) => $b['views'] <=> $a['views']);

// Sort
ksort($by_day);
arsort($clicks);
arsort($referrers);
arsort($pages);
arsort($page_views_by_page);
arsort($tz_counts);
foreach ($clicks_by_page as &$row) arsort($row);
unset($row);

// Latest 30 events for sanity check
$sample = array_slice($events, -30);

echo json_encode([
    'period_days'      => $days,
    'include_bots'     => $include_bots,
    'generated_at'     => gmdate('c'),
    'total_events'     => count($events),
    'page_views'       => $pv_count,
    'unique_sessions'  => count($human_sids) + ($include_bots ? count($bot_sids) : 0),
    'sessions_human'   => count($human_sids),
    'sessions_bot'     => count($bot_sids),
    'by_day'           => $by_day,
    'top_clicks'       => array_slice($clicks, 0, 25, true),
    'lang_split'       => $lang_counts,
    'devices'          => $devices,
    'top_referrers'    => array_slice($referrers, 0, 15, true),
    'top_pages'        => array_slice($pages, 0, 15, true),
    'page_views_by_page' => $page_views_by_page,
    'clicks_by_page'   => $clicks_by_page,
    'top_timezones'    => array_slice($tz_counts, 0, 10, true),
    'scroll_funnel'    => $scroll_funnel,
    'scroll_funnel_by_page' => $scroll_funnel_by_page,
    'page_stats'       => $page_stats,
    'sample'           => $sample,
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
