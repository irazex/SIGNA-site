# Signa Cafe release queue

## signa-id-omg-indexing-20261226

- **DONE**, 26 декабря 2026 WITA. Выпущен [PR #48](https://github.com/irazex/SIGNA-site/pull/48), main e606bc54f8b420b3f7a8ea277a4781963eee6614. Заголовок индонезийской статьи про OMG сократился с 71 до 59 символов. Независимое ревью прошло. Тесты Stories и крона прошли, все 15 записей прошли проверку данных.
- По FTPS и HTTPS сошлась контрольная сумма Stories bd5d6e9dc476f4283aea94c21cfb981a14d26f9c85f012f7b3b89659c79694d9. Число записей осталось 15, в карте 60 адресов. Chrome подтвердил полную загрузку при переходе на /?lang=id и /stories/id/omg-cold-drink-nusa-dua. Обе страницы отдают HTTP 200 со своим canonical.
- В живом тесте Bing у статьи исчезло замечание к заголовку. Bing подтвердил отправку [главной ID](https://www.bing.com/webmasters/urlinspection?siteUrl=https%3A%2F%2Fsigna.cafe%2F&urlToInspect=https%253A%252F%252Fsigna.cafe%252F%253Flang%253Did) и [статьи](https://www.bing.com/webmasters/urlinspection?siteUrl=https%3A%2F%2Fsigna.cafe%2F&urlToInspect=https%253A%252F%252Fsigna.cafe%252Fstories%252Fid%252Fomg-cold-drink-nusa-dua). Google добавил [статью](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Asigna.cafe&id=l4FQa7OQzXFFAfCrdFQe9A) в приоритетную очередь. У Google главная ID уже в индексе со своим canonical.
- За 15 минут 19 секунд прошло 16 проверок без ошибок. В журнале хостинга с 15:54:12 до 16:09:54 WITA зафиксировано 62 ответа HTTP 200 по двум страницам, карте и файлу Stories. Ответов 5xx не было.
- После отправки Bing ещё показывал сохранённые ноябрьские обходы. В Google статья пока вне индекса. Повторная проверка индексации Signa назначена на 30 декабря.
- Копия для отката в закрытой папке хостинга .signa-id-omg-rollback-e606bc54f8b4-20261226T075412Z/stories.json.

## signa-localized-indexing-20261216

- **DONE**, 16 декабря 2026 WITA. На основных страницах, в Stories и на странице пиццы появились прямые HTML-ссылки на главную, меню, «О нас» и контакты на других языках. Переключатель загружает новый документ по существующему адресу с `?lang=ru` или `?lang=id`. [PR #43](https://github.com/irazex/SIGNA-site/pull/43).
- Search Console показывал для двух языковых главных английский canonical по обходу 1 декабря. У шести других URL не было данных об обходе и ссылающейся странице. Живой тест Google подтвердил доступность русской главной и индонезийского меню.
- Выпущен main `546e352bd838180897f504a9fd0633d2827f5eea`. Его дерево совпало с проверенной ревизией `30eac48654fd`. Независимое ревью прошло, замечание LOGIC-01 исправлено. Сборка прошла, тесты Stories и крона 23/23.
- Под замком хостинга сохранены семь прежних файлов. После переключения все семь побайтно совпали с Git. Копия для отката лежит в закрытой папке хостинга `~/.signa-language-discovery-rollback-546e352bd838-20261215T221347Z`.
- По HTTPS проверены 20 страниц, карта на 54 адреса и три редиректа. На проде Chrome подтвердил восемь переходов с полной перезагрузкой и canonical для выбранного языка. Проверены переходы по новым ссылкам со страницы пиццы и из Stories.
- 16 декабря к 06:21 WITA Search Console подтвердил восемь запросов на приоритетный обход и повторную отправку `sitemap.xml`. При повторной проверке отчёт Google ещё показывал прежние статусы всех восьми адресов.
- Наблюдение за сайтом завершилось успешно. Пять адресов проверялись 25 раз за 15 минут 29 секунд. В журнале хостинга с 06:17 до 06:31 WITA по проверенным маршрутам было 183 ответа 200 и два ответа 301. Записей с 5xx нет.

## signa-page-stats-20261210

- **DONE**, 10 декабря 2026 WITA. Во вкладке Analytics админки появилась таблица просмотров и глубины чтения по каждой странице, у каждого поста своя строка. Счётчик посещений теперь стоит и на Stories, постах и `/pizza`, все страницы присылают отметки прокрутки 25, 50, 75 и 100 %. [PR #39](https://github.com/irazex/SIGNA-site/pull/39) · [устройство](../docs/agents/analytics.md).
- Выпущен main `3153d4b1462d`, его дерево совпало с проверенной ревизией `739f7dd5e08a`. Ревью по чек-листу (DATA, INT, LOGIC, MONEY, REL, SEC; 3 части) нашло одно замечание REL-10 W в новой проверке `tools/deploy-site.sh`, оно исправлено и перепроверено. ИТОГ PASS.
- До выката копии восьми файлов на хостинге (`story.php`, `stories.php`, `admin.php`, `analytics.php`, `track.php`, `src/admin.jsx`, `lib/stories.php`, `pizza.php`) совпали с main `d7859319cf4f`. Копия перезаписанных файлов лежит в закрытой папке хостинга `~/.signa-page-stats-rollback-d7859319cf4f`.
- Первая попытка выката в 04:29 остановилась на проверке первого фото: хостинг не ответил за 60 секунд, больше ничего не заливалось. Вторая шла с 04:31 до 04:37 WITA, встроенная проверка прошла. По FTP семь залитых PHP-файлов и `src/admin.jsx` совпали с Git, главная ссылается на новую сборку `core.js?v=28ebc88d21`.
- Счётчик есть на `/pizza`, `/pizza?lang=id`, `/stories`, `/stories/ru` и посте на английском и русском. `analytics.php` без входа отвечает 401, папка `/analytics/` 404, `track.php` принимает события (204).
- Headless Chrome размером с телефон прошёл по пяти живым страницам. В журнале хостинга появились просмотры с `v: 2` и отметки глубины. Новый `analytics.php` на копии сегодняшнего журнала посчитал ожидаемое: пицца и меню 100 %, пост и главная 50 %, список Stories 0 %. Такие прогоны помечаются как боты и в админке по умолчанию не видны. За те же сутки по UTC на сайте 46 просмотров от людей, глубина у них считается с этого выпуска.
- За 15 минут после выката 144 проверки прошли без сбоев: страницы, пост, вход в админку, `analytics.php` (401 без входа), `track.php` и ссылка на сборку страницы пиццы.

## signa-pizza-cuts-20261210

- **DONE**, 10 декабря 2026 WITA. В последней главе `/pizza` пиццу режут по кадру Codex: шесть кусков без тёмных полос, сыр и базилик не сдвинуты, один кусок выезжает. На телефоне текст в конце истории больше не наезжает на пиццу, они уезжают вместе. [PR #38](https://github.com/irazex/SIGNA-site/pull/38).
- Выпущен main `d7859319cf4f`, его дерево совпало с проверенной ревизией `352a538c6327`. Ревью по чек-листу: `90d31c7dee84` (нарезка, LOGIC, MONEY, REL, SEC, 42 правила) и `352a538c6327` (конец истории, LOGIC, MONEY, SEC, 30 правил) прошли без находок, ИТОГ PASS.
- До выката пять файлов страницы пиццы на хостинге совпали с `fdd5995915a9`. Их копия лежит в закрытой папке хостинга `~/.signa-pizza-cuts-rollback-fdd5995915a9`.
- Выкат через `tools/deploy-site.sh` шёл с 04:08 до 04:13 WITA, встроенная проверка прошла. `sliced.webp`, `slice.webp` и `js/pizza.js` побайтно совпали с Git (`sliced.webp` со второй попытки: хостинг один раз не ответил за 60 секунд).
- Headless Chrome открыл живую страницу: на телефоне 393×760 в трёх точках конца истории текст и пицца не пересекаются, на 1440×900 кусок выезжает. Снимки отправлены владельцу.
- За 15 минут после выката 84 проверки доступности и ссылки на сборку страницы прошли без сбоев.

## signa-pizza-page-20261210

- **DONE**, 10 декабря 2026 WITA. Новая страница [signa.cafe/pizza](https://signa.cafe/pizza) на трёх языках: по прокрутке шар теста становится «Маргаритой», в конце пиццу режут на шесть кусков, и один кусок выезжает к кнопкам заказа. Во всех шапках появился пункт «Пицца». [PR #37](https://github.com/irazex/SIGNA-site/pull/37).
- Выпущен main `fdd5995915a9`, его дерево совпало с проверенной ревизией `256acf43e3e3`. Ревью по чек-листу (DATA, INT, LOGIC, MONEY, REL, SEC; 4 части диффа) завершилось с ИТОГ PASS без находок. Тесты Stories прошли 22 из 22, `build:check` тоже прошёл.
- До выката живые копии 13 перезаписываемых файлов сверены с main `e6d724d86e19`. Совпали 12. `src/site.jsx` на хостинге был старше main, но страницы его не загружают. Копия для отката лежит в закрытой папке хостинга `~/.signa-pizza-rollback-e6d724d86e19`.
- Выкат через `tools/deploy-site.sh` шёл с 03:29 до 03:37 WITA, его встроенная проверка прошла. 37 слоёв, картинка для соцсетей и `js/pizza.js` побайтно совпали с Git. `/pizza`, `?lang=ru` и `?lang=id` отвечают 200. `/pizza/`, `?lang=en` и `?lang=xx` отвечают 301 на `/pizza`. `lib/pizza/` закрыта (404). Страница есть в карте сайта и `llms.txt`, в разметке MenuItem с ценой 65000 IDR.
- Headless Chrome открыл живую страницу на 1440×900, 820×1180 и 390×844 без ошибок JavaScript. Все слои загрузились примерно за 5–6 секунд с Мака на Бали. Если пролистать до конца раньше, пиццы не будет, пока не догрузится фото.
- IndexNow принял три адреса страницы (HTTP 200).
- Индонезийский текст выпущен без проверки носителем по решению владельца; сомнительные слова перечислены в `docs/agents/pizza.md`, п. 5.
- За 15 минут после выката 108 проверок доступности и ссылки на сборку страницы прошли без сбоев.

## signa-language-reload-20261205

- **DONE**, 5 декабря 2026 WITA. Переключатель EN, RU и ID заново загружает текущую страницу. У главной, меню, «О кафе» и контактов есть русский и индонезийский HTML по адресам с параметром языка. Добавлена индонезийская история о супе с лососем, исправлены язык Open Graph и RSS для Stories и ответ 404 для отсутствующих статей. [PR #33](https://github.com/irazex/SIGNA-site/pull/33) · [PR #34](https://github.com/irazex/SIGNA-site/pull/34) · [PR #35](https://github.com/irazex/SIGNA-site/pull/35).
- Начальная маршрутизация выпущена из `27e7d029154e`, статья из `af431e2a01db`. Применены только новые поля индонезийской версии статьи. На Balilikko при синхронизации сохранены обе будущие публикации и история их подготовки, рабочая ревизия после #34 — `347308c34e9b`.
- Финальная ревизия сайта `f7d049f61bd93c5536eabc27ae90bdeaf2d4694a` совпала с проверенной `4c06f6a6b0be`. Сборка воспроизвелась на Mac и Balilikko. Под замком хостинга 14 файлов сверены до и после переключения, публичные сборки совпали с Git. Отпечаток общего JavaScript в HTML — `1b8eff4323`. Копии для отката лежат в закрытых папках хостинга `.signa-language-reload-rollback-27e7d029154e`, `.signa-salmon-id-rollback-af431e2a01db` и `.signa-rendered-locales-rollback-f7d049f61bd9`.
- На рабочем сайте все 48 URL карты отвечают HTTP 200 и указывают собственные основные адреса. Проверены 12 основных URL, локализованные меню и FAQ без JavaScript, редиректы HTTP, www и `index.html`, ленты RSS и доступ с профилями Googlebot, bingbot, OAI-SearchBot, Claude-SearchBot и PerplexityBot. [Карта сайта](https://signa.cafe/sitemap.xml) · [Справочник для ИИ](https://signa.cafe/llms.txt).
- Chrome подтвердил видимые переводы и полную перезагрузку при смене языка на ширине 1280 и 390 пикселей. Все 23 теста прошли. В журналах проверенных страниц и служебных файлов за первые минуты после переключения ответов 5xx нет.
- За 15 минут 10 секунд после выката все 27 проверок доступности и отпечатка сборки прошли. Замок хостинга освобождён.
- Google и Bing обработали карту и обнаружили в ней все 48 адресов. Google принял запросы на индексирование русской главной и «О кафе», Bing подтвердил доступ к индонезийскому меню. IndexNow принял 15 адресов. На момент постраничной сверки в Google было 21 из 48 URL, в Bing — 33. [Google Sitemaps](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Asigna.cafe) · [Bing Sitemaps](https://www.bing.com/webmasters/sitemaps?siteUrl=https%3A%2F%2Fsigna.cafe%2F).

## signa-coffee-sitewide-20261205

- **DONE**, 5 декабря 2026 WITA. На страницах Menu и Place и в сводке `llms.txt` кофе называется просто «coffee». Обновлены также описания для поиска и соцсетей и версии страниц без JavaScript. [Menu](https://signa.cafe/menu.html) · [Place](https://signa.cafe/about.html) · [сводка сайта](https://signa.cafe/llms.txt) · [PR #31](https://github.com/irazex/SIGNA-site/pull/31).
- На хостинг выпущен коммит `a6898e39f850` из main. Его файлы совпали с проверенным коммитом `6a57697c4877`. Независимое ревью INT, LOGIC, MONEY, REL и SEC прошло без замечаний. Сборка воспроизводится, все 23 теста прошли.
- После публикации проверены все 39 страниц из карты сайта, в том числе 32 языковые версии статей. Вместе с языковыми адресами, лентами RSS, сводкой сайта, файлами данных и сборками проверка охватила 64 публичных URL. Упоминаний категории кофе не осталось. Chrome показал исправленный текст на Menu и Place при ширине 1440 и 390 пикселей, во всех трёх положениях переключателя языка, а также без JavaScript.
- Под замком хостинга проверены обе HTML-страницы, обе JavaScript-сборки и шаблон `llms.php`. После переключения они совпали с Git. Содержимое публичного `llms.txt` отличается от прежнего только правкой слова. В запросах проверки ошибок Apache не было.
- Копия для отката лежит в закрытой папке хостинга `.signa-site-coffee-rollback-eb96d632c292`. Те же пять прежних файлов доступны в коммите `eb96d632c292`.

## signa-home-coffee-20261204

- **DONE**, 4 декабря 2026 WITA. На главной SIGNA текст начинается с «Coffee, pizza, pasta & all-day breakfast». Описание для поиска, предпросмотр ссылки, ключевые слова и версия без JavaScript тоже используют «coffee». [Главная страница](https://signa.cafe/) · [PR #29](https://github.com/irazex/SIGNA-site/pull/29).
- Выпущен коммит `f2ea730feb9a` из main. Его дерево совпало с проверенным коммитом `3f96fc726d8d`. Независимое ревью LOGIC, MONEY, REL и SEC завершилось без замечаний, сборка и 23 теста прошли.
- Под замком хостинга проверены подготовленные файлы и сохранена предыдущая версия. После переключения четыре HTML-файла и общий JavaScript совпали с Git по HTTPS. SHA-256 главной — `c6cd1975419270040460d1c83fecbcdf46d4800e7f3e32f25d89cae7b822c1e9`.
- На рабочем сайте Chrome показал новую формулировку при ширине 1440 и 390 пикселей, а также с отключённым JavaScript. Журнал Apache не зафиксировал ошибок в запросах проверки.
- Копия для отката лежит в закрытой папке хостинга `.signa-home-coffee-rollback-a994269a2308`. Прежние `js/core.js`, `index.html`, `menu.html`, `about.html` и `visit.html` также доступны в коммите `a994269a2308`.

## signa-place-pinterest-20261204

- **DONE**, 4 декабря 2026, 23:02 WITA. В галерее Inside SIGNA опубликованы кадры № 12, 06, 14, 31, 24, 47, 21 и 52 из декабрьской подборки Pinterest. [Галерея на сайте](https://signa.cafe/about.html#experience) · [PR #27](https://github.com/irazex/SIGNA-site/pull/27).
- На хостинг выпущен коммит `99283f84a567` из main. Его файлы совпадают с проверенным коммитом `da68eb94e0a6`. Независимое ревью INT, LOGIC, MONEY, REL и SEC прошло без замечаний. Сборка воспроизводится, все 23 теста прошли.
- Под замком хостинга восемь WebP сверены по HTTPS до переключения страниц. После переключения четыре HTML-файла, общий JavaScript и все восемь фотографий побайтно совпали с Git. SHA-256 файла `js/core.js` — `8482b6e54febb90f7452ffd5d27ecabdabbddcea05383c8a79f796712553b329`.
- Chrome на рабочем сайте загрузил восемь разных фотографий при ширине 1440 и 390 пикселей. Горизонтальной прокрутки и ошибок JavaScript нет. Описания снимков переключаются на EN, RU и ID. В журнале Apache ошибок для фотографий и запросов проверки не было.
- Для отката на хостинге сохранены прежние `js/core.js`, `index.html`, `about.html`, `menu.html` и `visit.html` в закрытой папке `.signa-place-rollback-fa16002d82c2`. Те же файлы есть в коммите `fa16002d82c2`.

## signa-stories-native-languages-20261204

- **DONE**, 4 декабря 2026 WITA. [PR #24](https://github.com/irazex/SIGNA-site/pull/24), проверенная ревизия `ae6ac7c2352c`, слияние в main `77e2c3d33dc3`. Независимое ревью INT, LOGIC, MONEY и SEC: ИТОГ PASS, находок нет.
- Что выпущено: генератор Stories пишет сначала бриф, затем EN, RU и ID отдельными писателями-носителями без текста на других языках, затем редактор-носитель на каждом языке и сверка с брифом (`tools/story-facts.mjs`). Модель `gpt-5.5` и капы прежние. Сайт на FTP не менялся, выкатывать на хостинг нечего: меняется только крон-генератор.
- VPS `/home/razex/signa-cafe-repo` под `buildfarm-global.lock` (ждали сборку bank-autopilot): `git pull --rebase --autostash` поверх локального коммита крона, HEAD `0beb6b09b454` с родителем `77e2c3d33dc3`. Node 20: `test-stories` 22/22, `test-cron` 1/1, `new-story --check` 12 постов без замечаний.
- Проверочная генерация без деплоя и уведомлений: `story-gen --count 1 --date 2026-12-17`, Watermelon Juice, 855/640/614 слов EN/RU/ID, 8 вызовов (бриф, три писателя, повтор ID, три редактора), около $0.54 по журналу вызовов. Коммит `eea28a3` оставлен на VPS локально, как коммиты крона (push с VPS недоступен). Пост скрыт до 17.12; крон 10.12 увидит занятый слот 17.12 и платную генерацию пропустит.
- Откат: на VPS `git checkout 3cec448 -- tools/` (прежний генератор), посты и реестр расходов не трогать.

## signa-localindonesia-verification-20261204

- **DONE**, 4 декабря 2026 WITA. [PR #22](https://github.com/irazex/SIGNA-site/pull/22), ревизия `afd191568305` прошла независимое ревью LOGIC, REL и SEC. Выпущен `index.html` из main `cc62467f14e1`.
- Прежний HTML сохранён и сверен с `29530143d347:index.html`. Замена проверена на временном файле и выполнена под блокировкой через HTTPS cPanel. Публичный HTML совпадает с выпущенным файлом, SHA-256 `910529733db3430322f449546487d4111c69f589a8123502cc882bd37617b996`.
- Local Indonesia подтвердил домен. [Публичная карточка SIGNA](https://localindonesia.net/usaha/signa-cafe-badung) вернула HTTP 200 и содержит прямую ссылку на `https://signa.cafe/`.

## signa-homepage-h1-20261130

- **DONE**, 30.11.2026 WITA. [PR #20](https://github.com/irazex/SIGNA-site/pull/20), проверенная ревизия `99761afd5339`, слияние в main `5977c281801f`. Независимое ревью LOGIC и SEC прошло.
- На хостинг `signa.cafe` передан `index.html`. Временный файл сверён перед переключением через FTP с TLS для входа и команд. HTTPS вернул точную копию из Git с SHA-256 `6064bc5ca499f124277e2c7777a5c9aa664519af7fa8e3945bc40cb2d90bd698`.
- Chrome на проде подтвердил один видимый H1 без JS, а с JS проверены EN на десктопе и RU/ID на мобильной ширине. Запрос с User-Agent Bingbot получил HTTP 200 и H1 в обычном HTML. IndexNow принял обновление главной с HTTP 200.
- Для отката `9d00f62a363e:index.html` сверен с предыдущей боевой копией до переключения.

## signa-stories-recovery-20261109

- Owner thread: `01a06f49-ffde-7933-9b13-b8900a0e6aaf` (task author).
- Repository: `irazex/signa-cafe`; source SHA: `77db70820d85cbf9ec7847880748731a565fb5b6`.
- Source snapshot SHA-256: `d6c9c5a7cad18b8c61cbc9e15cf1a84e5b12a9006a67aef9cee3a9bda934de50`; archive `signa-stories-77db7082.tar`. Contains only committed `tools/`, `data/`, `content.json`; no credentials or production env.
- State: **DONE**; started 2026-11-09 (WITA). Implemented locally on fresh `4fe9609`, source pushed fast-forward. 17/17 Node 20 offline gates passed; prior critic findings corrected and regression-tested. Install under shared/project mutexes, then actual content acceptance and independent POST.
- Physical target: VPS `103.174.115.136:8022`, `/home/razex/signa-cafe-repo` (Node 20 cron); website `atlas.multihost.cloud/signa.cafe` (Apache/PHP via existing FTP path).
- Shared mutex: `/home/razex/deploy-locks/buildfarm-global.lock`; project mutex `.story-runtime/weekly.lock`. Never remove another owner's lock.
- Migrations: none. Preserve live `data/story-costs.json`, existing stories, unpushed commits, `.env`, and all runtime response/notification state.
- Tests: 17/17 local offline tests passed on Node 20 and current Node, including real-Git cron retry, unresolved response, strict budget, corrupt ledger/story data, timezone and native prose guards; Bash syntax and existing 8-story validation passed. Network fix proved 5/5 photo HTTP 200 on VPS without paid generation.
- CI/CD profile: Signa has no qualified native CI/blue-green profile. This release uses the existing reviewed script/FTP path, source checksum, exclusive locks, backup and task-specific read-back. No claim of automatic CI/CD or blue-green installation; no Bank-only profile reused.
- Rollback: back up VPS tools + story/cost data and public stories JSON before install; restore only changed tool bytes at previous `4fe9609` and public JSON if needed. Do not roll back/remove actual cost records, response state or Telegram evidence. Existing pages remain served during the CLI install.
- Acceptance: one native EN/RU/ID article published on recovery date, one queued for 2026-11-12; exact public JSON/image read-back; future post hidden until its date; RSS/sitemap/llms reflect current content; Telegram accepted once; repeat cron does not call OpenAI or duplicate notification; model gpt-5.5 and $3/day, $10/month caps intact.
- Paid scope: only recovery article and next Thursday's reserve, bounded by existing caps; no backfill of missed weeks.
- Evidence: local test output + independent review; deployment/read-back receipt to be added after success. A source commit is not DONE.

- Superseded snapshot: source `3db3b9b19f6015ba2bb462bf3acedb5101f3b9a1`, digest `17665916b7d7759ff1c9ff035bfa2ba9e160b39f7569ab00867060872c1aa10c`. Final runtime adds definite-create rejection classification, serialized stale-lock recovery, and ledger-only failure commits. Reinstall waits for the currently owned single generation to end; no interruption or replay.

- Recovery acceptance update: first ID response ended incomplete at its output ceiling; final usage was recorded ($0.9964 total for this attempt), no article activated. Latest source keeps accepted language checkpoints, supports explicit GET-only recovery of already-billed responses, and uses GPT-5.5 reasoning low. Caps/output limits unchanged. Superseded source `450d61f7ee1ba025b8c4a3c99d4def4fb12ff8d7`, digest `dc087c3d6717dcd9409001f5f3f9a41c6370f8889e429d223c153e78c0b1da00`.

- Final recovery guard: known billed response read failure stops before new generation; original input_items must match current factual prompt. ID checker exempts only the exact multi-word menu name, while generic English copy is still rejected. Superseded source `f8e4729a677eff0983f90c028b2535033155225e`, digest `644bf6ed78f2e7329c1b428b39d8df636b3e6f2fa907061f910fbfc8c2dd7be0`.

- Reviewed content accepted: Big Breakfast EN/RU/ID completed from already-billed responses; final recovery used --budget0 and made no create calls. Editorial PRE PASS after targeted native corrections. Total November spend $1.1418, all failed/incomplete attempts included. Original 8 posts deep-equal previous source. New source includes reviewed article/assets, strict GET-only recovery, prompt-version checkpoints and native-writing corrections. Superseded source `2ea49a178d4b75aa53d255a45ed1dbe8cef32ec4`, digest `80028839d4e4344f75abce35d54b96c213b6620cf97281f6e317919e386a9042`.

- First activation read-back: public reviewed Big Breakfast RU URL HTTP200, correct dish cover and old cringe phrase absent. deploy-stories exact public JSON match, assets before JSON, costs published, IndexNow HTTP200. Running ordinary weekly job to announce once and prepare 2026-11-12.

- Final reserve accepted by independent editor for 2026-11-12: OMG EN/RU/ID, 50 000 IDR, exact Syrve dish image. No paid backfill or budget increases. Ordinary run proved failure alerts, retained accepted languages and booked all costs; after its geo rejection the existing billed candidate was corrected offline. Retry now receives its own previous JSON, and public fact fields reject internal writing notes. Code PRE PASS and 17/17 Node20 offline tests. November Signa total $1.5253. Superseded source `5a225bf44bdbca1c42e8ff33460c263f6cf9156a`, digest `a279a84fee0f439e2467b0f7e66a8a54eadf0fa963ecdbd661f7c9cf0f0d7839`.

- Finished 2026-11-09: independent technical POST PASS and editorial POST PASS. Public JSON SHA `643b72111bea9b1a2b0fca05b3f6323a7bfd6bc8c82857c77b420d2fb464b61d`, 10 stored/9 published, 33 sitemap URLs. Future 12Nov URLs 302 to matching indexes and absent from feed/sitemap/llms; all four referenced assets byte-match. Private cost/pricing/admin source paths remain403.
- Repeat acceptance 13:58:38-13:59:17 WITA: existing Thursday slot reused, no paid generation, no duplicate announcement; cost SHA `9a34418fca8615c0ee0833889a6b495d5182309ac492fcf345944ae4fc5198f6` unchanged, $1.5253 November; TG receipt18422 unchanged; pending=false. Crontab active09:00Thursday WITA. Actual future calendar opening remains unobserved until12Nov.
- Evidence: `deploy/evidence/signa-stories-recovery-20261109.json`, `docs/incidents/signa-stories-recovery-20261109.md`. Documentation-only closure does not rebuild or relabel source77db708/artifactd6c9c5. No new qualified CI/blue-green claim and no VPS push credential provisioned.

<a id="signa-salmon-story-price-20270101"></a>

## signa-salmon-story-price-20270101 - DONE LIVE 555512917 01.01.2027 23:16:17 WITA

- [№53](https://github.com/irazex/SIGNA-site/pull/53). Цена норвежского супа в Stories исправлена на 99k. На сайте с 01.01.2027 23:16:17 WITA, `5555129178eb503853cdcd42d7a27512a332a8f5`.
- Только статья norwegian-salmon-soup-nusa-dua и 12 полей EN/RU/ID в data/stories.json: 70 000 IDR → 99 000 IDR, Rp70.000 → Rp99.000. Остальные 15 постов неизменны (всего 16), будущий salmon-creamy-pasta-nusa-dua от 07.01 сохранён. Меню уже 99k, касса, iiko, Dishi, GoFood не изменены.
- Независимый ИТОГ PASS на 1f7669f53e8dd29a2f314e6d1922d4154f6ea4d8, дерево 32119f115a72f5ea9cafdc5feae4b6882a9969e3 совпало с main. Штатный new-story.mjs --check: 16/16, 0 предупреждений; Stories/cron 24/24, git diff --check PASS.
- Прежний stories.json на HTTPS и FTPS побайтно совпал с базой 0fd2858c7611ff9a49100c4698bdf539f56f19a3, blob 2c74d3ad4d25424b9e1b86de383d13ff754106ed. Проверены чистота tracked story и отсутствие generator/acquire/pending response. Под общим, weekly и хостинговым замками выполнен защищённый FTPS atomic swap только data/stories.json; costs/admin, обложки, пинги и уведомления не тронуты.
- Откат: закрытая резервная папка хостинга ~/.signa-salmon-price-rollback-5555129178eb-20270101T151510Z (исходный stories.json и manifest.json), оба сверены. До и после наблюдения FTPS/HTTPS нового JSON побайтно совпали с Git, SHA256 fb3386ede077cbbce98ee00f094bce2af751e15881bd0fb72f71792406589ddf. Все три замка штатно сняты.
- EN/RU/ID статьи 200: видимая цена 99 000 / Rp99.000, MenuItem Offer.price 99000, FAQ 99k; старые 70k отсутствуют в статье, JSON-LD/FAQ и meta. Цены меню EN/RU/ID 99k. Feed и индонезийский список Stories — лишь замена цены; EN/RU список, sitemap, llms, три версии другой статьи и content.json побайтно неизменны; будущие три маршрута 404, private endpoints 403/403/401 без изменений.
- OBSERVE_OK 23:32:26 WITA: 75/75 HTTP-проверок за 15 минут; 98 запросов после выпуска в двух SSL-журналах, 0 ответов 5xx. Откат не потребовался.

<a id="signa-menu-price-20270101"></a>

## signa-menu-price-20270101 - DONE LIVE a81f0052a 01.01.2027 17:26:34 WITA

- [№51](https://github.com/irazex/SIGNA-site/pull/51). Три цены меню Signa синхронизированы с базовым прайсом. На сайте с 01.01.2027 17:26:34 WITA, `a81f0052a69a54d3e52ce0089802118abc51d968`.
- Best Scramble 55k → 73k, French Omelette 75k → 85k, Norwegian salmon soup 70k → 99k. Caesar 79k уже совпадал. Источник: базовый прайс Syrve, read-only 01.01 в 13:03 WITA. Цены доставки, касса, iiko и Dishi не изменены.
- ИТОГ PASS независимого ревью DATA/INT/LOGIC/MONEY/REL/SEC на 9d3587f2abce9d04fd7b3421d2ff175152716f0d, дерево 0d609073c77f102369772899c579fdaffe2db14d совпало с main. Сборка и build:check прошли, тесты 24/24; 12/12 статических Offer, 24/24 no-JS. Нативный PHP/Chromium в Cloud недоступен; реальные серверные EN/RU/ID проверены на проде.
- Точечный выпуск с Balilikko под общим замком и замком FTPS-хостинга: 6/6 прежних файлов совпали с базой 60f007fa5f41c8804e9bb3d9d417402a5ef3ef20; сохранена и проверена резервная копия, затем 6/6 новых файлов атомарно заменены по одному. На хосте тронуты только content.json, js/core.js и четыре HTML-шаблона.
- Откат: закрытая папка хостинга ~/.signa-menu-price-rollback-a81f0052a69a-20270101T092345Z (6 исходных файлов и manifest.json с SHA256). Оба замка сняты штатно.
- По FTPS после выката и после наблюдения 6/6 совпали с Git, HTTPS content.json/core.js совпали с Git. Публичное меню EN/RU/ID: 12/12 цен в каждом языке, включая 73k, 85k, 99k и неизменные 79k. Главная, о кафе, контакты во всех трёх языках, Stories, Pizza, sitemap, llms и admin HTTP 200.
- OBSERVE_OK 17:42:37 WITA: 64/64 проверок за 15 минут; два HTTPS-журнала за период после переключения содержат 82 запроса, 0 ответов 5xx. Откат не потребовался.
