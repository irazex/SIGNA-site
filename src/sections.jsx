// sections.jsx
// All 8 homepage sections + bottom sticky CTA.
// Each section is self-contained and uses ScrapLayer for the scrapbook layer.

const { useState, useEffect, useRef, useMemo } = React;

// ============================================================
// i18n — string dictionary + language toggle
// ============================================================
const STRINGS = {
  en: {
    nav_tell: "Contact us", nav_menu: "Menu", nav_sig: "Signature",
    nav_place: "Place", nav_order: "Order", nav_find: "Find us",
    nav_home: "Home", nav_pizza: "Pizza", nav_about: "Place", nav_visit: "Visit", nav_stories: "Stories", language: "Language",
    place_interior: "Flowers line a long wooden table beneath four pendant lights.",
    place_detail: "A slice of pumpkin tart on a cake server.",
    place_brunch: "Scrambled eggs with bacon, mushrooms, beans and sourdough toast.",
    place_bar: "A white cup under the spout of the espresso machine.",
    place_tables: "Sunlight falls across the tables below a curved mirror.",
    place_drinks: "Basil leaves and a dried citrus wheel float on ice.",
    place_smoothies: "A glass of mango lassi topped with fresh mango and mint.",
    place_evening: "The Signa Cafe sign lights up above the entrance at night.",
    fullmenu_kicker: "These are just a few. The full menu — 180+ items —",
    fullmenu_cta: "OPEN FULL MENU ON DISHI",
    fullmenu_note: "live prices · photos · order online",
    cta_order: "Order →",
    // hero meta block
    hero_meta_loc: "— Nusa Dua · Bali", hero_meta_run: "Family-run · Since 2024",
    hero_meta_rating_lbl: "— Google rating", hero_meta_rating_val: "★ 4.7 · 1,426+ reviews",
    // hero tagline / blurb / stamp
    hero_tag_eat: "Eat.", hero_tag_meet: "Meet.", hero_tag_create: "Create.",
    hero_blurb: "Family-run cafe in Nusa Dua. Coffee, pizza, pasta, breakfast — all day. Come to eat, stay to meet, leave to create.",
    hero_stamp_run: "Family-run since 2024.",
    hero_stamp_more: "Coffee, pizza, pasta, breakfast — all day.",
    // hero CTAs
    hero_btn_menu: "MENU", hero_btn_order: "ORDER NOW",
    hero_btn_find: "FIND US",
    hero_note_tap: "tap any  ↓",
    hero_c_blurb: "Coffee, pizza, pasta & all-day breakfast in the heart of Nusa Dua. Eat, meet, create — all in one place.",
    hero_c_order: "ORDER", hero_c_contact: "CONTACT", hero_c_scroll: "Scroll",
    hero_c_google: " on Google", hero_c_reviews: "reviews",
    open_now: "OPEN", closed_now: "CLOSED",
    menu_hero: {
      ix: "MENU", kicker: "A taste of today's menu", titleA: "EAT,", titleB: "TODAY.",
      sub: "A few of today's picks below. The full live menu — 180+ items with photos, current prices and availability — lives on our ordering page.",
    },
    menu_food: {
      ix: "MENU", label: "About the food", titleA: "Made fresh,", titleB: "every day.",
      lead: "A short, honest menu that runs from the first flat white to the last evening plate.",
      paras: [
        "Signa is an all-day kitchen in Nusa Dua. Mornings start with coffee, syrniki and big breakfasts; afternoons bring fresh pasta and salads; evenings settle into shared plates and Bali cocktails.",
        "Most dishes have vegetarian versions and the bakery counter runs all day — with everything thirty percent off in the last two hours before close.",
        "The cards above show twelve seasonal picks. Prices are in IDR. The full live menu, with photos and current availability, lives on our ordering page.",
      ],
    },
    menu_categories: {},
    menu_full: "Full menu →", menu_pancakes: "try ricotta pancakes ↗",
    promo_label: "Daily perks", promo_title_a: "PERKS &", promo_title_b: "RITUALS.",
    promo_sub: "Small things that make Signa yours. Show up regularly — we notice.",
    promo_note: "↑ regulars favourite",
    sig_label: "Signature", sig_title_a: "ONE DISH —", sig_title_b: "ONE SCREEN.",
    about_story: {
      ix: "PLACE", label: "Who we are", titleA: "Your spot", titleB: "in Nusa Dua.",
      lead: "Signa is the all-day cafe on the corner — the one you come back to.",
      paras: [
        "We opened in 2024 with a simple idea: one room that works from the first morning coffee to the last evening plate. A place for laptop mornings and slow lunches, for friends catching up and for anyone who just wants good coffee and a reliable table.",
        "We serve coffee and keep the kitchen open all day — breakfast that doesn't stop at noon, pizza from the afternoon, pasta and shared plates into the evening.",
        "It's a neighbourhood cafe, not a destination restaurant. Come as you are, stay as long as you like.",
      ],
    },
    about_work: {
      ix: "PLACE", label: "Good to know", titleA: "Built for", titleB: "staying a while.",
      paras: [
        "Free fast WiFi and outlets at most tables make Signa a favourite for remote work — especially on weekday mornings. By evening the same room turns into a relaxed spot for dinner and drinks.",
        "Free on-site parking for bikes and cars. Outdoor seating is pet-friendly. A calm, unhurried room — no one will rush you out.",
      ],
    },
    exp_label: "The place", exp_title_a: "INSIDE", exp_title_b: "SIGNA.",
    exp_interior: "Interior", exp_detail: "Detail", exp_brunch: "Brunch", exp_bar: "Bar",
    exp_tables: "Tables", exp_drinks: "Drinks", exp_smoothies: "Smoothies", exp_evening: "Evening",
    exp_note: "expat-friendly ☕",
    visit_hero: {
      ix: "VISIT", kicker: "Visit & contact", titleA: "FIND US,", titleB: "NUSA DUA.",
      sub: "Open 08:00–23:00 every day. Map, hours, answers and a direct line to the team.",
    },
    faq_label: "Quick answers", faq_title_a: "QUESTIONS,", faq_title_b: "ANSWERED.",
    // location
    loc_label: "Location",
    loc_map_title: "Signa Cafe on Google Maps",
    loc_title_a: "NUSA DUA,", loc_title_b: "BUKIT.",
    loc_address_lbl: "Address", loc_address_val: "Jl. Dharmawangsa, Jl. Raya Kampial, Benoa",
    loc_hours_lbl: "Hours", loc_hours_val: "08:00 — 23:00",
    loc_phone_lbl: "Phone",
    loc_wa_lbl: "WhatsApp", loc_wa_val: "Tap to message",
    loc_ig_lbl: "Instagram",
    loc_parking_note: "free parking ✿",
    loc_directions: "Get directions",
    // footer
    foot_label: "That's us.",
    foot_email_lbl: "Email", foot_order_lbl: "Order online",
    foot_loc_lbl: "Location", foot_loc_val: "Nusa Dua, Bali",
    foot_copy: "2026 · all rights",
    foot_tagline: "Signa Cafe · family-run since 2024",
    hero_btn_tell: "CONTACT US", hero_btn_tell_sub: "review or complain",
    fb_label: "Tell us",
    fb_title_a: "HOW WAS", fb_title_b: "YOUR FOOD?",
    fb_sub: "Three ways to keep Signa honest — dine-in or delivery. Pick one, we read every message.",
    fb_c1_h: "Something off?",
    fb_c1_p: "Cold food, wrong item, slow service — message the manager on WhatsApp. We fix it the same day.",
    fb_c1_cta: "Complain to manager",
    fb_c2_h: "Loved it?",
    fb_c2_p: "Leave a Google review — it's the single biggest thing you can do to help new guests find Signa.",
    fb_c2_cta: "Google review",
    fb_c3_h: "Got an idea?",
    fb_c3_p: "Two-minute form. Menu, atmosphere, music, kids zone — anything. We read every line.",
    fb_c3_cta: "Share an idea",
    bottom_tell: "CONTACT ↗",
  },
  ru: {
    place_interior: "Длинный деревянный стол с цветами под четырьмя подвесными лампами.",
    place_detail: "Ломтик тыквенного тарта на лопатке.",
    place_brunch: "Скрембл с беконом, грибами, фасолью и тостами из хлеба на закваске.",
    place_bar: "Белая чашка под носиком кофемашины.",
    place_tables: "Солнце освещает столики под зеркалом с закруглёнными краями.",
    place_drinks: "В стакане со льдом листья базилика и сушёный кружок цитруса.",
    place_smoothies: "Манговый ласси с кусочками свежего манго и мятой.",
    place_evening: "Над входом в кафе светится вывеска Signa Cafe.",
    nav_tell: "Контакты", nav_menu: "Меню", nav_sig: "Сигнечные",
    nav_place: "Место", nav_order: "Заказ", nav_find: "Как найти",
    nav_home: "Главная", nav_pizza: "Пицца", nav_about: "О нас", nav_visit: "Визит", nav_stories: "Истории", language: "Язык",
    fullmenu_kicker: "Это лишь часть. Полное меню — 180+ блюд —",
    fullmenu_cta: "ОТКРЫТЬ ПОЛНОЕ МЕНЮ",
    fullmenu_note: "актуальные цены · фото · заказ онлайн",
    cta_order: "Заказать →",
    hero_meta_loc: "— Нуса Дуа · Бали", hero_meta_run: "Семейное · С 2024 года",
    hero_meta_rating_lbl: "— Рейтинг Google", hero_meta_rating_val: "★ 4.7 · 1426+ отзывов",
    hero_tag_eat: "Ешь.", hero_tag_meet: "Общайся.", hero_tag_create: "Твори.",
    hero_blurb: "Семейное кафе в Нуса Дуа. Кофе, пицца, паста, завтраки — весь день. Приходи поесть, оставайся пообщаться, уходи творить.",
    hero_stamp_run: "Семейное кафе с 2024.",
    hero_stamp_more: "Кофе, пицца, паста, завтраки — весь день.",
    hero_btn_menu: "МЕНЮ", hero_btn_order: "ЗАКАЗАТЬ",
    hero_btn_find: "КАК НАЙТИ",
    hero_note_tap: "нажми  ↓",
    hero_c_blurb: "Кофе, пицца, паста и завтраки весь день в самом сердце Нуса Дуа. Заходите поесть, встретиться с друзьями или поработать.",
    hero_c_order: "ЗАКАЗАТЬ", hero_c_contact: "КОНТАКТЫ", hero_c_scroll: "Листайте",
    hero_c_google: " в Google", hero_c_reviews: "отзывов",
    open_now: "ОТКРЫТО", closed_now: "ЗАКРЫТО",
    menu_hero: {
      ix: "МЕНЮ", kicker: "Что попробовать", titleA: "В МЕНЮ", titleB: "СЕГОДНЯ.",
      sub: "Ниже несколько блюд из нашего меню. На странице заказа вы найдёте больше 180 позиций с фотографиями и актуальными ценами.",
    },
    menu_food: {
      ix: "МЕНЮ", label: "О кухне", titleA: "Готовим", titleB: "каждый день.",
      lead: "Утром варим флэт уайт, вечером подаём блюда на компанию.",
      paras: [
        "Утром в Signa приходят на кофе, сырники и большие завтраки. Днём готовим пасту и салаты, вечером подаём коктейли.",
        "У многих блюд есть вегетарианский вариант. Выпечка есть весь день, а за два часа до закрытия на десерты действует скидка 30%.",
        "Выше двенадцать сезонных блюд. Цены указаны в индонезийских рупиях. Полное меню и наличие блюд смотрите на странице заказа.",
      ],
    },
    menu_categories: { All: "Все", Breakfast: "Завтраки", Pizza: "Пицца", Pasta: "Паста", Main: "Горячее", Drinks: "Напитки", Dessert: "Десерты" },
    menu_full: "Полное меню →", menu_pancakes: "попробуйте сырники ↗",
    promo_label: "Акции", promo_title_a: "ПРИЯТНЫЕ", promo_title_b: "БОНУСЫ.",
    promo_sub: "Загляните утром на кофе или приходите вечером на десерт со скидкой.",
    promo_note: "↑ любят постоянные гости",
    sig_label: "Избранное", sig_title_a: "ПРИСМОТРИТЕСЬ", sig_title_b: "ПОБЛИЖЕ.",
    about_story: {
      ix: "КАФЕ", label: "О нас", titleA: "Своё место", titleB: "в Нуса Дуа.",
      lead: "Signa — семейное кафе на углу, куда можно зайти с утра и вернуться к ужину.",
      paras: [
        "Мы открылись в 2024 году. Хотели, чтобы за одним столом утром можно было поработать с чашкой кофе, днём неспешно пообедать, а вечером встретиться с друзьями.",
        "Мы варим кофе и готовим весь день. Завтрак можно заказать и после полудня, а с двух часов печём пиццу. Вечером гости часто берут пасту или несколько блюд на всех.",
        "Заходите, когда удобно, и оставайтесь, сколько хочется.",
      ],
    },
    about_work: {
      ix: "КАФЕ", label: "Полезно знать", titleA: "Можно", titleB: "задержаться.",
      paras: [
        "У большинства столиков есть розетки, в зале быстрый бесплатный Wi-Fi. В будни сюда часто приходят с ноутбуком, а вечером встречаются за ужином или бокалом вина.",
        "На территории есть бесплатная парковка для машин и байков. На открытой площадке можно сидеть с питомцами.",
      ],
    },
    exp_label: "Интерьер", exp_title_a: "КАК ВЫГЛЯДИТ", exp_title_b: "SIGNA.",
    exp_interior: "Зал", exp_detail: "Детали", exp_brunch: "Бранч", exp_bar: "Бар",
    exp_tables: "Столики", exp_drinks: "Напитки", exp_smoothies: "Смузи", exp_evening: "Вечером",
    exp_note: "здесь встречаются друзья ☕",
    visit_hero: {
      ix: "КОНТАКТЫ", kicker: "Как добраться", titleA: "ЖДЁМ ВАС", titleB: "В НУСА ДУА.",
      sub: "Открыты ежедневно с 08:00 до 23:00. Здесь карта, маршрут, ответы на частые вопросы и контакты команды.",
    },
    faq_label: "Полезно знать", faq_title_a: "ЧАСТЫЕ", faq_title_b: "ВОПРОСЫ.",
    loc_label: "Локация",
    loc_map_title: "Signa Cafe на Google Картах",
    loc_title_a: "НУСА ДУА,", loc_title_b: "БУКИТ.",
    loc_address_lbl: "Адрес", loc_address_val: "Jl. Dharmawangsa, Jl. Raya Kampial, Benoa",
    loc_hours_lbl: "Часы", loc_hours_val: "08:00 — 23:00",
    loc_phone_lbl: "Телефон",
    loc_wa_lbl: "WhatsApp", loc_wa_val: "Написать в чат",
    loc_ig_lbl: "Instagram",
    loc_parking_note: "бесплатная парковка ✿",
    loc_directions: "Проложить маршрут",
    foot_label: "Это мы.",
    foot_email_lbl: "Email", foot_order_lbl: "Заказать онлайн",
    foot_loc_lbl: "Локация", foot_loc_val: "Нуса Дуа, Бали",
    foot_copy: "2026 · все права",
    foot_tagline: "Signa Cafe · семейное кафе с 2024",
    hero_btn_tell: "СВЯЗАТЬСЯ", hero_btn_tell_sub: "отзыв или жалоба",
    fb_label: "Контакты",
    fb_title_a: "НУ КАК", fb_title_b: "ВАМ ЕДА?",
    fb_sub: "Три способа нам сказать — в зале или по доставке. Выберите один, мы читаем всё.",
    fb_c1_h: "Что-то не так?",
    fb_c1_p: "Холодная еда, пропущенный заказ, медленный сервис — напишите менеджеру в WhatsApp. Решаем в тот же день.",
    fb_c1_cta: "Написать менеджеру",
    fb_c2_h: "Понравилось?",
    fb_c2_p: "Оставьте отзыв в Google — это самое важное, что вы можете сделать, чтобы помочь новым гостям найти Signa.",
    fb_c2_cta: "Отзыв в Google",
    fb_c3_h: "Есть идея?",
    fb_c3_p: "Две минуты. Меню, атмосфера, музыка, детская зона — что угодно. Читаем каждую строчку.",
    fb_c3_cta: "Поделиться",
    bottom_tell: "СВЯЗЬ ↗",
  },
  id: {
    place_interior: "Meja kayu panjang dengan vas bunga di bawah empat lampu gantung.",
    place_detail: "Sepotong tart labu di atas spatula kue.",
    place_brunch: "Telur orak-arik dengan bacon, jamur, kacang dan roti panggang sourdough.",
    place_bar: "Cangkir putih di bawah cerat mesin espresso.",
    place_tables: "Sinar matahari menerangi meja-meja di bawah cermin bertepi lengkung.",
    place_drinks: "Daun basil dan irisan jeruk kering di atas es dalam gelas.",
    place_smoothies: "Segelas lassi mangga dengan potongan mangga segar dan daun mint.",
    place_evening: "Papan nama Signa Cafe menyala di atas pintu masuk pada malam hari.",
    nav_tell: "Kontak", nav_menu: "Menu", nav_sig: "Andalan",
    nav_place: "Tempat", nav_order: "Pesan", nav_find: "Lokasi",
    nav_home: "Beranda", nav_pizza: "Pizza", nav_about: "Tentang", nav_visit: "Kunjungi", nav_stories: "Cerita", language: "Bahasa",
    fullmenu_kicker: "Ini hanya beberapa. Menu lengkap — 180+ item —",
    fullmenu_cta: "BUKA MENU LENGKAP",
    fullmenu_note: "harga terkini · foto · pesan online",
    cta_order: "Pesan →",
    hero_meta_loc: "— Nusa Dua · Bali", hero_meta_run: "Bisnis keluarga · Sejak 2024",
    hero_meta_rating_lbl: "— Rating Google", hero_meta_rating_val: "★ 4.7 · 1.426+ ulasan",
    hero_tag_eat: "Makan.", hero_tag_meet: "Berkumpul.", hero_tag_create: "Berkarya.",
    hero_blurb: "Kafe keluarga di Nusa Dua. Kopi, pizza, pasta, sarapan — sepanjang hari. Datang untuk makan, tinggal untuk berkumpul, pergi untuk berkarya.",
    hero_stamp_run: "Bisnis keluarga sejak 2024.",
    hero_stamp_more: "Kopi, pizza, pasta, sarapan — sepanjang hari.",
    hero_btn_menu: "MENU", hero_btn_order: "PESAN SEKARANG",
    hero_btn_find: "LOKASI",
    hero_note_tap: "ketuk apa saja  ↓",
    hero_c_blurb: "Kopi, pizza, pasta, dan sarapan sepanjang hari di Nusa Dua. Mampir untuk makan, bertemu teman, atau bekerja.",
    hero_c_order: "PESAN", hero_c_contact: "KONTAK", hero_c_scroll: "Gulir",
    hero_c_google: " di Google", hero_c_reviews: "ulasan",
    open_now: "BUKA", closed_now: "TUTUP",
    menu_hero: {
      ix: "MENU", kicker: "Pilihan hari ini", titleA: "MAKAN APA", titleB: "HARI INI?",
      sub: "Ini beberapa pilihan dari dapur kami. Lihat lebih dari 180 pilihan di halaman pemesanan, lengkap dengan foto, harga terbaru, dan info ketersediaan.",
    },
    menu_food: {
      ix: "MENU", label: "Dari dapur", titleA: "Dimasak segar", titleB: "setiap hari.",
      lead: "Dari flat white di pagi hari sampai hidangan untuk berbagi saat makan malam.",
      paras: [
        "Pagi di Signa biasanya dimulai dengan kopi, syrniki, dan sepiring sarapan lengkap. Siang hari ada pasta segar dan salad. Saat malam, pesan beberapa hidangan untuk berbagi dan segelas koktail.",
        "Banyak hidangan bisa dipesan dalam versi vegetarian. Aneka kue tersedia sepanjang hari, dengan diskon 30% mulai dua jam sebelum tutup.",
        "Di atas ada dua belas pilihan musiman. Semua harga dalam rupiah. Buka halaman pemesanan untuk melihat menu lengkap dan hidangan yang tersedia.",
      ],
    },
    menu_categories: { All: "Semua", Breakfast: "Sarapan", Pizza: "Pizza", Pasta: "Pasta", Main: "Hidangan utama", Drinks: "Minuman", Dessert: "Hidangan penutup" },
    menu_full: "Menu lengkap →", menu_pancakes: "coba panekuk ricotta ↗",
    promo_label: "Promo harian", promo_title_a: "PROMO", promo_title_b: "SIGNA.",
    promo_sub: "Mampir untuk minum kopi di pagi hari atau nikmati diskon kue menjelang tutup.",
    promo_note: "↑ favorit pelanggan tetap",
    sig_label: "Pilihan Signa", sig_title_a: "LIHAT LEBIH", sig_title_b: "DEKAT.",
    about_story: {
      ix: "KAFE", label: "Tentang kami", titleA: "Tempat singgah", titleB: "di Nusa Dua.",
      lead: "Signa adalah kafe keluarga di sudut jalan. Anda bisa mampir pagi dan kembali untuk makan malam.",
      paras: [
        "Kami membuka Signa pada 2024. Kami ingin orang bisa bekerja sambil minum kopi di pagi hari, menikmati makan siang tanpa terburu-buru, atau bertemu teman sepulang kerja di tempat yang sama.",
        "Kami menyajikan kopi dan memasak sepanjang hari. Sarapan tetap bisa dipesan lewat tengah hari, sedangkan pizza tersedia mulai pukul 14.00. Malamnya ada pasta dan hidangan untuk berbagi.",
        "Silakan mampir dan duduk selama Anda mau.",
      ],
    },
    about_work: {
      ix: "KAFE", label: "Fasilitas", titleA: "Nyaman untuk", titleB: "duduk lama.",
      paras: [
        "Wi-Fi cepat tersedia gratis dan sebagian besar meja punya stopkontak. Banyak tamu membawa laptop pada pagi hari kerja. Menjelang malam, orang datang untuk makan dan minum bersama.",
        "Parkir motor dan mobil tersedia gratis di lokasi. Hewan peliharaan boleh ikut di area duduk luar.",
      ],
    },
    exp_label: "Suasana kafe", exp_title_a: "SUASANA DI", exp_title_b: "SIGNA.",
    exp_interior: "Ruang makan", exp_detail: "Detail", exp_brunch: "Brunch", exp_bar: "Bar",
    exp_tables: "Meja", exp_drinks: "Minuman", exp_smoothies: "Smoothie", exp_evening: "Malam",
    exp_note: "tempat bertemu teman ☕",
    visit_hero: {
      ix: "KONTAK", kicker: "Lokasi dan kontak", titleA: "TEMUI KAMI", titleB: "DI NUSA DUA.",
      sub: "Buka setiap hari pukul 08.00–23.00. Cari petunjuk arah, baca pertanyaan umum, atau hubungi tim kami.",
    },
    faq_label: "Informasi kunjungan", faq_title_a: "PERTANYAAN", faq_title_b: "UMUM.",
    loc_label: "Lokasi",
    loc_map_title: "Signa Cafe di Google Maps",
    loc_title_a: "NUSA DUA,", loc_title_b: "BUKIT.",
    loc_address_lbl: "Alamat", loc_address_val: "Jl. Dharmawangsa, Jl. Raya Kampial, Benoa",
    loc_hours_lbl: "Jam", loc_hours_val: "08:00 — 23:00",
    loc_phone_lbl: "Telepon",
    loc_wa_lbl: "WhatsApp", loc_wa_val: "Ketuk untuk chat",
    loc_ig_lbl: "Instagram",
    loc_parking_note: "parkir gratis ✿",
    loc_directions: "Petunjuk arah",
    foot_label: "Itulah kami.",
    foot_email_lbl: "Email", foot_order_lbl: "Pesan online",
    foot_loc_lbl: "Lokasi", foot_loc_val: "Nusa Dua, Bali",
    foot_copy: "2026 · hak cipta",
    foot_tagline: "Signa Cafe · bisnis keluarga sejak 2024",
    hero_btn_tell: "HUBUNGI KAMI", hero_btn_tell_sub: "ulasan atau keluhan",
    fb_label: "Kontak",
    fb_title_a: "BAGAIMANA", fb_title_b: "MAKANANNYA?",
    fb_sub: "Tiga cara untuk jujur kepada Signa — di tempat atau pesan antar. Pilih satu, kami baca semuanya.",
    fb_c1_h: "Ada yang salah?",
    fb_c1_p: "Makanan dingin, pesanan salah, layanan lambat — hubungi manajer via WhatsApp. Kami selesaikan hari itu juga.",
    fb_c1_cta: "Hubungi manajer",
    fb_c2_h: "Suka banget?",
    fb_c2_p: "Tinggalkan ulasan Google — hal terpenting yang bisa Anda lakukan agar tamu baru menemukan Signa.",
    fb_c2_cta: "Ulasan Google",
    fb_c3_h: "Punya ide?",
    fb_c3_p: "Formulir 2 menit. Menu, suasana, musik, area anak — apa saja. Kami baca setiap baris.",
    fb_c3_cta: "Bagikan ide",
    bottom_tell: "KONTAK ↗",
  },
};
const T = (lang) => (key) => (STRINGS[lang] || STRINGS.en)[key] || STRINGS.en[key] || key;
window.STRINGS = STRINGS;
window.T = T;

// Per-item i18n helper for content.json fields.
// loc(item, 'title', 'ru') → item.title_ru || item.title || ""
// Admin "Translate via GPT" populates *_ru / *_id fields on each content.json entry.
function loc(obj, field, lang) {
  if (!obj || !field) return "";
  if (lang && lang !== "en") {
    const v = obj[field + "_" + lang];
    if (v) return v;
  }
  return obj[field] || "";
}
window.loc = loc;

function LangToggle({ lang, page = "home" }) {
  const opts = [{ id: "en", label: "EN" }, { id: "ru", label: "RU" }, { id: "id", label: "ID" }];
  return (
    <div className="lang-toggle" role="group" aria-label={T(lang)("language")}>
      {opts.map(({ id, label }) => {
        const url = new URL(window.location.href);
        if (id === "en") url.searchParams.delete("lang");
        else url.searchParams.set("lang", id);
        const active = lang === id;
        return (
          <a
            key={id}
            href={`${url.pathname}${url.search}${url.hash}`}
            hrefLang={id}
            lang={id}
            aria-current={active ? "page" : undefined}
            className={`lang-btn${active ? " active" : ""}`}
            onClick={() => {
              if (!active) window.__signaTrack?.({ t: "lang", page, from: lang, to: id });
            }}
          >{label}</a>
        );
      })}
    </div>
  );
}
window.LangToggle = LangToggle;

// ============================================================
// PARALLAX DECORATION
// ============================================================
function ParallaxDecor({ src, alt, top, bottom, left, right, width, speed = -0.15, rotate = 0, spin = false, z = 0, drop = true }) {
  return (
    <div
      className={`parallax ${spin ? "parallax-spin" : ""}`}
      aria-hidden="true"
      style={{
        top, bottom, left, right,
        width,
        "--speed": speed,
        "--rot": rotate + "deg",
        zIndex: z
      }}>
      
      <img
        src={src}
        alt={alt || ""}
        loading="lazy"
        style={drop ? null : { filter: "none" }} />
      
    </div>);

}
window.ParallaxDecor = ParallaxDecor;

// ============================================================
// HEADER
// ============================================================
function SignaHeader({ lang, setLang }) {
  const onNav = (href) => (e) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const t = window.T(lang || "en");
  return (
    <header className="signa-header" data-screen-label="header">
      <div className="signa-header-row">
        <a className="signa-mark" href="#hero" onClick={onNav("#hero")}>
          <span className="star" aria-hidden="true"></span>
          <span className="name">Signa<span style={{ color: "var(--red)" }}>.</span></span>
        </a>
        <nav>
          <a href="#feedback" onClick={onNav("#feedback")}>{t("nav_tell")}</a>
          <a href="#menu" onClick={onNav("#menu")}>{t("nav_menu")}</a>
          <a href="#signature" onClick={onNav("#signature")}>{t("nav_sig")}</a>
          <a href="#experience" onClick={onNav("#experience")}>{t("nav_place")}</a>
          <a href="#order" onClick={onNav("#order")}>{t("nav_order")}</a>
          <a href="#location" onClick={onNav("#location")}>{t("nav_find")}</a>
        </nav>
        <window.LangToggle lang={lang || "en"} />
        <div className="header-open-status header-slot">
          <window.OpenStatus compact />
        </div>
        <a className="desk-cta" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">{t("cta_order")}</a>
        <button className="burger" aria-label="Open menu">
          <span></span>
        </button>
      </div>
      {/* Hero-overlay copy of the timer — fades in only while on hero */}
      <div className="header-open-status hero-overlay" aria-hidden="true">
        <window.OpenStatus compact />
      </div>
    </header>);

}

// ============================================================
// HERO  — 4 variants: A (current), B (dotted Sigma), C (photo), D (asymmetric)
// ============================================================
function HeroMeta({ lang }) {
  const t = window.T(lang || "en");
  return (
    <div className="hero-meta mono">
      <div>
        <div style={{ color: "rgba(0,0,0,.45)" }}>{t("hero_meta_loc")}</div>
        <b style={{ color: "var(--ink)" }}>{t("hero_meta_run")}</b>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ color: "rgba(0,0,0,.45)" }}>{t("hero_meta_rating_lbl")}</div>
        <b style={{ color: "var(--ink)" }}>{t("hero_meta_rating_val")}</b>
      </div>
    </div>
  );
}
function HeroCTAs({ scrapOn, lang }) {
  const t = window.T(lang || "en");
  return (
    <div className="hero-cta-stack">
      {scrapOn && <div className="h-note hand-only">{t("hero_note_tap")}</div>}
      <a className="h-btn red" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
        <span>{t("hero_btn_menu")}</span><span className="arr">→</span>
      </a>
      <a className="h-btn" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
        <span>{t("hero_btn_order")}</span><span className="arr">→</span>
      </a>
      <a className="h-btn outline" href="#location"
        onClick={(e) => { e.preventDefault(); document.querySelector("#location")?.scrollIntoView({ behavior: "smooth" }); }}>
        <span>{t("hero_btn_find")}</span><span className="arr">→</span>
      </a>
      <a className="h-btn outline subtle" href="#feedback"
        onClick={(e) => { e.preventDefault(); document.querySelector("#feedback")?.scrollIntoView({ behavior: "smooth" }); }}>
        <span>{t("hero_btn_tell")} <span style={{ opacity: .6, marginLeft: 4 }}>· {t("hero_btn_tell_sub")}</span></span>
        <span className="arr">↗</span>
      </a>
    </div>
  );
}

function HeroSection({ scrapOn, lang, variant = "auto" }) {
  // Unified breakpoint with CSS @media — 768px is the mobile/tablet cutoff used everywhere
  const [isMobile, setIsMobile] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 768px)").matches : true
  );
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  let actualVariant = variant;
  if (variant === "auto" || !variant) actualVariant = isMobile ? "D" : "B";
  if (actualVariant === "B") return <HeroVariantB scrapOn={scrapOn} lang={lang} />;
  if (actualVariant === "C") return <HeroVariantC scrapOn={scrapOn} lang={lang} />;
  if (actualVariant === "D") return <HeroVariantD scrapOn={scrapOn} lang={lang} />;
  if (actualVariant === "E") return <HeroVariantE scrapOn={scrapOn} lang={lang} />;
  return <HeroVariantA scrapOn={scrapOn} lang={lang} />;
}

function HeroVariantA({ scrapOn }) {
  const ref = window.useReveal();
  return (
    <section id="hero" className="s-section hero-sec v-a" ref={ref} data-screen-label="01 hero">
      <div className="hero-left">
        <HeroMeta />
        <h1 className="hero-headline">
          <span className="scribble s1">{scrapOn ? "↑ since 2024" : ""}</span>
          EAT.<br />
          MEET.<br />
          <span className="r">CREATE.</span>
          <span className="scribble s2">{scrapOn ? "all-day ✿" : ""}</span>
        </h1>
        <div className="hero-stamp">
          <div className="star-big" aria-hidden="true"></div>
          <div className="stamp-text">
            Urban food.<br />
            <b>Coffee, pizza, pasta, breakfast — all day.</b>
          </div>
        </div>
      </div>
      <HeroCTAs scrapOn={scrapOn} />
      {scrapOn && (
        <window.ScrapLayer
          items={[
            { kind: "sparkle", top: "120px", right: "12%", rotate: 8, size: 36 },
            { kind: "heart", top: "44%", left: "-6px", rotate: -16, size: 44 },
            { kind: "star", top: "60%", right: "8%", rotate: 14, size: 46 },
          ]}
        />
      )}
    </section>
  );
}

// ============================================================
// FLOATING SYRNIK — 3D centerpiece with dripping caramel
// ============================================================
function FloatingSyrnik() {
  const stageRef = React.useRef(null);

  // Subtle pointer-driven parallax tilt on the syrnik
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let raf;
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) / r.width;   // -0.5..0.5 around center
      const dy = (e.clientY - cy) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        stage.style.setProperty("--mx", dx.toFixed(3));
        stage.style.setProperty("--my", dy.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="syrnik-stage" ref={stageRef} aria-hidden="true">
      <div className="syrnik-halo"></div>

      <div className="syrnik-3d">
        <div className="syrnik-bob">
          <div className="syrnik-tilt">
            {/* 3D model centerpiece — real photogrammetry mesh */}
            <window.Syrnik3D />
          </div>
        </div>

        {/* contact shadow on the ground */}
        <div className="syrnik-shadow"></div>
      </div>
    </div>
  );
}

function HeroVariantB({ scrapOn, lang }) {
  const ref = window.useReveal();
  const t = window.T(lang || "en");
  return (
    <section id="hero" className="s-section hero-sec v-b" ref={ref} data-screen-label="01 hero">
      <div className="hero-left">
        <HeroMeta lang={lang} />
        <div className="hero-b-wordmark">
          <img src="assets/logo-dotted-sigma.png" alt="Signa wordmark" />
        </div>
        <div className="hero-b-tag">
          <span>{t("hero_tag_eat")}</span>&nbsp;<span>{t("hero_tag_meet")}</span>&nbsp;<span className="r">{t("hero_tag_create")}</span>
        </div>
        <div className="hero-stamp">
          <div className="star-big" aria-hidden="true"></div>
          <div className="stamp-text">
            {t("hero_stamp_run")}<br />
            <b>{t("hero_stamp_more")}</b>
          </div>
        </div>
      </div>
      <HeroCTAs scrapOn={scrapOn} lang={lang} />
      {scrapOn && (
        <window.ScrapLayer
          items={[
            { kind: "sparkle", top: "40%", right: "8%", rotate: 12, size: 36 },
            { kind: "heart", top: "70%", left: "-6px", rotate: -16, size: 44 },
          ]}
        />
      )}
    </section>
  );
}

function HeroVariantC({ scrapOn, lang }) {
  const ref = window.useReveal();
  const bgRef = React.useRef(null);
  const t = T(lang);
  const site = _content().site || {};
  const reviewCount = new Intl.NumberFormat(lang).format(Number(site.reviewCount) || 1426);

  // Flag body so the floating header timer hides (variant C has its own)
  React.useEffect(() => {
    document.body.classList.add("hero-c-active");
    return () => document.body.classList.remove("hero-c-active");
  }, []);

  // Parallax background — follows mouse on desktop, device tilt on mobile
  React.useEffect(() => {
    const bg = bgRef.current;
    if (!bg) return;
    let raf;
    const apply = (px, py) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        bg.style.setProperty("--px", px.toFixed(3));
        bg.style.setProperty("--py", py.toFixed(3));
      });
    };
    const onMove = (e) => {
      apply((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2);
    };
    const onOrient = (e) => {
      const px = Math.max(-1, Math.min(1, (e.gamma || 0) / 28));
      const py = Math.max(-1, Math.min(1, ((e.beta || 0) - 45) / 28));
      apply(px, py);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onOrient, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onOrient);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="hero" className="hero-sec v-c" ref={ref} data-screen-label="01 hero">
      <div className="hero-c-bg" ref={bgRef} aria-hidden="true"></div>
      <div className="hero-c-overlay" aria-hidden="true"></div>
      <div className="hero-c-content">
        <div className="hero-c-top mono">
          <span className="hero-c-loc">Nusa Dua · Bali</span>
          <span className="hero-c-hours"><window.OpenStatus compact lang={lang} /></span>
        </div>

        <div className="hero-c-mid">
          <h1 className="hero-c-title" lang="en">
            <span className="l l1">EAT.</span>
            <span className="l l2">MEET.</span>
            <span className="l l3 r">CREATE.</span>
          </h1>
          <p className="hero-c-blurb">{t("hero_c_blurb")}</p>
        </div>

        <div className="hero-c-bottom">
          <div className="hero-c-ctas">
            <a className="h-btn red" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
              <span>{t("hero_btn_menu")}</span><span className="arr">→</span>
            </a>
            <a className="h-btn paper" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
              <span>{t("hero_c_order")}</span><span className="arr">→</span>
            </a>
            <a className="h-btn outline-paper" href={window.sitePageUrl("/visit.html", lang)}>
              <span>{t("hero_c_contact")}</span><span className="arr">↗</span>
            </a>
          </div>
          <a className="hero-c-scroll" href="#feedback"
            onClick={(e) => { e.preventDefault(); document.querySelector("#feedback")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span>{t("hero_c_scroll")}</span>
            <span className="hero-c-scroll-line" aria-hidden="true"></span>
          </a>
        </div>
      </div>

      {/* Reviews strip pinned to bottom of hero (full-bleed black bar) */}
      <a className="hero-c-reviews" href="https://g.page/r/CZpcFedoGOxKEAE/review" target="_blank" rel="noreferrer">
        <span className="rev-stars" aria-hidden="true">★★★★★</span>
        <b>{site.rating || "4.7"}</b>
        <span className="rev-on">{t("hero_c_google")}</span>
        <span className="rev-count">{reviewCount}+ {t("hero_c_reviews")}</span>
        <span className="rev-arr" aria-hidden="true">↗</span>
      </a>
    </section>
  );
}

function HeroVariantD({ scrapOn, lang }) {
  const ref = window.useReveal();
  const t = window.T(lang || "en");
  return (
    <section id="hero" className="s-section hero-sec v-d" ref={ref} data-screen-label="01 hero">
      <div className="hero-d-grid">
        <div className="hero-d-left">
          <div className="hero-d-star" aria-hidden="true"></div>
          <div className="hero-d-mark">SIGNA<span className="r">.</span></div>
        </div>
        <div className="hero-d-right">
          <HeroMeta lang={lang} />
          <h2 className="hero-d-tagline">
            {t("hero_tag_eat")} {t("hero_tag_meet")} <span className="r">{t("hero_tag_create")}</span>
          </h2>
          <p className="hero-d-blurb">
            {t("hero_blurb")}
          </p>
          <HeroCTAs scrapOn={scrapOn} lang={lang} />
        </div>
      </div>
      {scrapOn && (
        <window.ScrapLayer
          items={[
            { kind: "sparkle", top: "20%", left: "40%", rotate: 8, size: 34 },
          ]}
        />
      )}
    </section>
  );
}

function HeroVariantE({ scrapOn }) {
  const ref = window.useReveal();
  return (
    <section id="hero" className="hero-sec v-e" ref={ref} data-screen-label="01 hero">
      <div className="hero-e-grid">
        <div className="hero-e-text">
          <HeroMeta />
          <h1 className="hero-e-title">
            EAT.<br />
            MEET.<br />
            <span className="r">CREATE.</span>
          </h1>
          <div className="hero-e-blurb">
            <b>Family-run, Nusa Dua.</b><br />
            Coffee, pizza, pasta, breakfast — all day.
          </div>
          <HeroCTAs scrapOn={scrapOn} />
        </div>

        <div className="hero-e-stage" aria-hidden="true">
          <div className="hero-e-halo"></div>
          <div className="hero-e-star-bg"></div>
          <img className="hero-e-product" src="assets/syrniki.webp" alt="" />
        </div>
      </div>

      {scrapOn && (
        <window.ScrapLayer
          items={[
            { kind: "sparkle", top: "8%", right: "8%", rotate: 12, size: 36 },
          ]}
        />
      )}
    </section>
  );
}

// Wire variant E into the dispatcher
function _hookHeroE(){}

// ============================================================
// BRAND / BERNARD
// ============================================================
function BrandSection({ scrapOn }) {
  const ref = window.useReveal();
  return (
    <section id="brand" className="brand-sec reveal" ref={ref} data-screen-label="02 brand">
      <div className="brand-label">
        <b>02 / Brand</b> &nbsp; — &nbsp; George Bernard, mascot
      </div>

      <div className="brand-image" aria-hidden="true"></div>

      <div className="brand-content">
        <h2 className="brand-quote">
          <span className="r">EAT.</span><br />
          MEET.<br />
          <span className="r">CREATE.</span>
        </h2>
        <div className="brand-cite">
          — The Signa promise &nbsp; · &nbsp; Family-run since 2024 &nbsp; · &nbsp; Nusa Dua, Bali
        </div>
      </div>

      {scrapOn &&
      <window.ScrapLayer
        over
        items={[
        { kind: "sparkle", top: "20%", right: "8%", rotate: 12, size: 32, stroke: "var(--paper)" },
        { kind: "arrow", bottom: "30%", left: "8%", rotate: -18, size: 40, stroke: "var(--red)" }]
        }
        notes={[
        { text: "that's bernard →", top: "30%", left: "28%", rotate: -4, fontSize: 20, red: true }]
        } />

      }
    </section>);

}

// ============================================================
// MENU
// ============================================================
const MENU_DATA_DEFAULT = [
  { id: 1, title: "Syrniki — cottage cheese pancakes", price: "80k", cat: "breakfast", img: "assets/syrniki.webp", badge: "★ Popular", tags: ["veg"] },
  { id: 2, title: "Big Breakfast", price: "85k", cat: "breakfast", img: "assets/photo-breakfast.webp", badge: "★ Popular" },
  { id: 3, title: "Best Scramble", price: "55k", cat: "breakfast", img: "assets/photo-9742.webp", tags: ["veg"] },
  { id: 4, title: "Pizza Margarita", price: "65k", cat: "pizza", img: "assets/pizza-margherita.webp", badge: "from 14:00", tags: ["veg"] },
  { id: 5, title: "Creamy Beef Bacon Pasta", price: "80k", cat: "pasta", img: "assets/photo-dinner.webp" },
  { id: 6, title: "Big Poke Bowl", price: "75k", cat: "main", img: "assets/photo-9887.webp", badge: "★ Chef's" },
  { id: 7, title: "Caesar Salad", price: "79k", cat: "main", img: "assets/photo-9831.webp" },
  { id: 8, title: "Mango smoothie", price: "60k", cat: "drinks", img: "assets/photo-smoothie.webp", tags: ["veg"] },
];
const _content = () => (window.CONTENT || {});
// content.json arrives after this file runs (hydrateContent is async), so the
// menu, tiles and FAQ are read at render time, not at load: until 26.11.2026 the
// site always showed the defaults below and content.json edits never reached it.
const menuData = () => (window.CONTENT && window.CONTENT.menu) || MENU_DATA_DEFAULT;

const menuCats = () => (window.CONTENT && window.CONTENT.menuCategories) || ["All", "Breakfast", "Pizza", "Pasta", "Main", "Drinks", "Dessert"];

function MenuSection({ scrapOn, lang }) {
  const MENU_DATA = menuData();
  const MENU_CATS = menuCats();
  const t = T(lang);
  const categoryLabels = new Map(Object.entries(t("menu_categories")));
  const [cat, setCat] = useState("All");
  const ref = window.useReveal();
  const filtered = useMemo(() => {
    if (cat === "All") return MENU_DATA;
    return MENU_DATA.filter((m) => m.cat.toLowerCase() === cat.toLowerCase());
  }, [cat, MENU_DATA]);

  return (
    <section id="menu" className="s-section menu-sec reveal" ref={ref} data-screen-label="menu">
      {/* s-label + menu-title removed: duplicates PageHero on /menu.html, and
          numbering doesn't make sense once sections are split across pages. */}
      <div className="menu-head">
        <div className="menu-pills" role="tablist">
          {MENU_CATS.map((c) =>
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            className={`menu-pill ${cat === c ? "active" : ""}`}
            onClick={() => setCat(c)}>
            {categoryLabels.get(c) || c}</button>
          )}
        </div>
      </div>

      <div className="menu-grid">
        {filtered.map((m, i) =>
        <a
          key={m.id}
          className={`menu-card ${m.accent ? "accent" : ""}`}
          style={m.img ? { backgroundImage: `url('${m.img}')` } : null}
          href="https://signa.dishi.rest/"
          target="_blank"
          rel="noreferrer">
          
            {m.badge && <span className="badge">{window.loc(m, "badge", lang)}</span>}
            <div className="ovl"></div>
            <div className="cap">
              <span className="title">{window.loc(m, "title", lang)}</span>
              {m.desc && <span className="desc">{window.loc(m, "desc", lang)}</span>}
              <span className="price">{m.price}</span>
            </div>
          </a>
        )}
      </div>

      <div className="menu-foot">
        {scrapOn ?
        <span className="h-note hand-only">{t("menu_pancakes")}</span> :
        <span></span>}
        <a href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
          {t("menu_full")}
        </a>
      </div>

      {scrapOn &&
      <window.ScrapLayer
        items={[
        { kind: "arrow", top: "40%", right: "0", rotate: -22, size: 38 }]
        } />

      }
    </section>);

}

// ============================================================
// SIGNATURE — horizontal swipe carousel
// ============================================================
const SIGNATURE_DEFAULT = [
  { n: 1, title: "Ricotta\nPancakes", meta: "Brunch · 80k", img: "assets/photo-breakfast.webp" },
  { n: 2, title: "Mango\nSmoothie",   meta: "Cold · 60k",   img: "assets/photo-smoothie.webp" },
  { n: 3, title: "Family\nDinner",    meta: "Evening · 120k+", img: "assets/photo-dinner.webp" },
];


const signatureData = () => (window.CONTENT && window.CONTENT.signatureDishes) || SIGNATURE_DEFAULT;

function SignatureSection({ scrapOn, lang }) {
  const SIGNATURE_DATA = signatureData();
  const t = T(lang);
  const railRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const ref = window.useReveal();

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let raf;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const slides = rail.querySelectorAll(".sig-slide");
        let best = 0;let bestDist = Infinity;
        const railLeft = rail.getBoundingClientRect().left;
        slides.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const dist = Math.abs(r.left - railLeft);
          if (dist < bestDist) {bestDist = dist;best = i;}
        });
        setIdx(best);
      });
    };
    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => {rail.removeEventListener("scroll", onScroll);cancelAnimationFrame(raf);};
  }, []);

  return (
    <section id="signature" className="sig-sec reveal" ref={ref} data-screen-label="signature">
      <div className="sig-head">
        <div className="s-label" style={{ color: "rgba(255,254,249,.55)" }}>
          <span className="dot"></span>
          {t("sig_label")}
        </div>
        <h2 className="sig-title">
          {t("sig_title_a")}<br />
          <span className="r">{t("sig_title_b")}</span>
        </h2>
      </div>

      {/* Parallax syrniki — anchored deep inside signature, peeks from left edge */}
      <window.ParallaxDecor
        src="assets/syrniki.webp"
        alt=""
        top="auto"
        bottom="60px"
        left="-18vw"
        width="clamp(180px, 26vw, 320px)"
        speed={0.10}
        rotate={8}
        z={0} />
      

      <div className="sig-rail" ref={railRef}>
        {SIGNATURE_DATA.map((s, i) =>
        <div key={s.n} className="sig-slide" style={{ backgroundImage: `url('${s.img}')` }}>
            <div className="ovl"></div>
            <div className="top-lbl"><b>{String(s.n).padStart(2, "0")}</b> &nbsp;/ {String(SIGNATURE_DATA.length).padStart(2, "0")}</div>
            <div className="cap">
              <h3>{(window.loc(s, "title", lang) || "").split("\n").map((line, j) =>
              <React.Fragment key={j}>{line}{j === 0 && <br />}</React.Fragment>
              )}</h3>
              <div className="meta">{window.loc(s, "meta", lang)}</div>
            </div>
          </div>
        )}
      </div>

      <div className="sig-progress">
        <div className="sig-dots">
          {SIGNATURE_DATA.map((_, i) =>
          <span key={i} className={i === idx ? "on" : ""}></span>
          )}
        </div>
        <div className="sig-count">
          {String(idx + 1).padStart(2, "0")} / {String(SIGNATURE_DATA.length).padStart(2, "0")}
        </div>
      </div>
    </section>);

}

// ============================================================
// EXPERIENCE — tile mosaic
// ============================================================
const EXPERIENCE_TILES = [
  { cls: "c1", img: "assets/place/long-table.webp",    label: "exp_interior", alt: "place_interior", position: "50% 64%" },
  { cls: "c2", img: "assets/place/pumpkin-tart.webp",  label: "exp_detail",   alt: "place_detail",   position: "44% 41%" },
  { cls: "c3", img: "assets/place/big-breakfast.webp", label: "exp_brunch",   alt: "place_brunch" },
  { cls: "c4", img: "assets/place/espresso-bar.webp",  label: "exp_bar",      alt: "place_bar",      position: "50% 59%" },
  { cls: "c5", img: "assets/place/window-tables.webp", label: "exp_tables",   alt: "place_tables",   position: "45% 73%" },
  { cls: "c6", img: "assets/place/basil-citrus.webp",  label: "exp_drinks",   alt: "place_drinks" },
  { cls: "c7", img: "assets/place/mango-lassi.webp",   label: "exp_smoothies", alt: "place_smoothies" },
  { cls: "c8", img: "assets/place/night-entrance.webp", label: "exp_evening",  alt: "place_evening",  position: "50% 20%" },
];


function ExperienceSection({ scrapOn, lang }) {
  const ref = window.useReveal();
  const translate = T(lang);
  return (
    <section id="experience" className="s-section exp-sec reveal" ref={ref} data-screen-label="06 experience">
      <div className="exp-head">
        <div className="s-label">
          <span className="dot"></span>{translate("exp_label")}
        </div>
        <h2 className="exp-title">
          {translate("exp_title_a")} <span className="r">{translate("exp_title_b")}</span>
        </h2>
      </div>

      <div className="exp-grid">
        {EXPERIENCE_TILES.map((t) =>
        <div
          key={t.cls}
          role="img"
          aria-label={translate(t.alt)}
          className={`exp-cell ${t.cls} ${t.red ? "red" : ""} ${t.ink ? "ink" : ""}`}
          style={{ backgroundImage: `url('${t.img}')`, backgroundPosition: t.position }}>

            {(t.red || t.ink) && <div className="exp-star" aria-hidden="true"></div>}
            <div className="lbl">{translate(t.label)}</div>
          </div>
        )}
      </div>

      {scrapOn &&
      <window.ScrapLayer
        items={[
        { kind: "smiley", top: "120px", right: "12px", rotate: 8, size: 44 }]
        }
        notes={[
        { text: translate("exp_note"), top: "60px", left: "60%", rotate: -2, fontSize: 20 }]
        } />

      }
    </section>);

}

// ============================================================
// ORDER
// ============================================================
function OrderSection({ scrapOn }) {
  const ref = window.useReveal();
  return (
    <section id="order" className="s-section order-sec reveal" ref={ref} data-screen-label="order">
      <div className="s-label">
        <span className="dot"></span>Order
      </div>
      <h2 className="order-title">
        ORDER, <span className="r">NOW.</span>
      </h2>

      <div className="order-stack">
        <a className="order-card red"
        href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
          <div>
            SIGNA.MENU
            <span className="meta">In-house ordering · fastest</span>
          </div>
          <span className="arr">→</span>
        </a>
        <a className="order-card solid"
        href="https://gofood.link/a/L3hUVxW" target="_blank" rel="noreferrer">
          <div>
            GoFood
            <span className="meta">Delivery via Gojek</span>
          </div>
          <span className="arr">↗</span>
        </a>
        <a className="order-card"
        href="https://food.grab.com/id/en/restaurant/signa-cafe-benoa-delivery/6-C6KJEEXWNENGJX"
        target="_blank" rel="noreferrer">
          <div>
            GrabFood
            <span className="meta">Delivery via Grab</span>
          </div>
          <span className="arr">↗</span>
        </a>
        <a className="order-card"
        href="https://wa.me/+6289654027190" target="_blank" rel="noreferrer">
          <div>
            WhatsApp
            <span className="meta">Talk to manager · table booking</span>
          </div>
          <span className="arr">↗</span>
        </a>
      </div>

      <div className="order-note">
        Open 08—22 · last order 21:30
      </div>

      {scrapOn && (
        <window.ScrapLayer
          notes={[
            { text: "fastest ↓", top: "16%", left: "8%", rotate: -6, fontSize: 22, red: true },
          ]}
        />
      )}

      {/* Parallax pizza — bigger, more off-screen on the right, no spin, parallax drift only */}
      <window.ParallaxDecor
        src="assets/pizza-margherita.webp"
        alt=""
        top="-450px"
        right="-22vw"
        width="clamp(300px, 50vw, 600px)"
        speed={0.10}
        rotate={-10}
        spin={false}
        z={0} />
    </section>
  );
}

// ============================================================
// LOCATION
// ============================================================
function LocationSection({ scrapOn, lang }) {
  const ref = window.useReveal();
  const t = window.T(lang || "en");
  return (
    <section id="location" className="s-section loc-sec reveal" ref={ref} data-screen-label="08 location">
      <div className="s-label">
        <span className="dot"></span>{t("loc_label")}
      </div>
      <h2 className="loc-title">
        {t("loc_title_a")}<br /><span className="r">{t("loc_title_b")}</span>
      </h2>

      <div className="loc-map loc-map-google">
        <iframe
          title={t("loc_map_title")}
          src={`https://maps.google.com/maps?q=loc:-8.817627,115.190137&hl=${lang || "en"}&z=17&t=m&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
          allowFullScreen=""
          style={{ border: 0, width: "100%", height: "100%", display: "block" }}
        />
        <div className="corner">NUSA DUA · BALI</div>
      </div>

      <a className="loc-directions-btn"
        href="https://www.google.com/maps/dir/?api=1&destination=Signa+Cafe%2C+Jl.+Dharmawangsa%2C+Jl.+Raya+Kampial%2C+Benoa%2C+Nusa+Dua%2C+Bali+80361"
        target="_blank" rel="noreferrer">
        <span className="loc-dir-icon" aria-hidden="true">⤴</span>
        <span className="loc-dir-text">{t("loc_directions")}</span>
        <span className="loc-dir-arr">→</span>
      </a>

      <div className="loc-meta">
        <a className="loc-row"
        href="https://maps.google.com/maps?daddr=Signa Cafe, Jl. Dharmawangsa Jl. Raya Kampial, Benoa, Kec. Kuta Sel., Kabupaten Badung, Bali 80361"
        target="_blank" rel="noreferrer">
          <span className="lbl">{t("loc_address_lbl")}</span>
          <span className="val">{t("loc_address_val")}</span>
          <span className="arr">→</span>
        </a>
        <div className="loc-row">
          <span className="lbl">{t("loc_hours_lbl")}</span>
          <span className="val">{t("loc_hours_val")}</span>
          <span></span>
        </div>
        <a className="loc-row" href="tel:+6289654027190">
          <span className="lbl">{t("loc_phone_lbl")}</span>
          <span className="val">+62 896 540 27 190</span>
          <span className="arr">→</span>
        </a>
        <a className="loc-row" href="https://wa.me/+6289654027190" target="_blank" rel="noreferrer">
          <span className="lbl">{t("loc_wa_lbl")}</span>
          <span className="val">{t("loc_wa_val")}</span>
          <span className="arr">↗</span>
        </a>
        <a className="loc-row" href="https://www.instagram.com/signa.cafe/" target="_blank" rel="noreferrer">
          <span className="lbl">{t("loc_ig_lbl")}</span>
          <span className="val">@signa.cafe</span>
          <span className="arr">↗</span>
        </a>
      </div>

      {scrapOn &&
      <window.ScrapLayer
        notes={[
        { text: t("loc_parking_note"), bottom: "5%", right: "5%", rotate: -4, fontSize: 20, red: true }]
        } />

      }
    </section>);

}

// ============================================================
// FEEDBACK — complain / love / suggest
// ============================================================
function FeedbackSection({ scrapOn, lang }) {
  const ref = window.useReveal();
  const t = window.T(lang || "en");
  return (
    <section id="feedback" className="s-section fb-sec reveal" ref={ref} data-screen-label="03 feedback">
      <div className="s-label">
        <span className="dot"></span>{t("fb_label")}
      </div>
      <h2 className="fb-title">
        {t("fb_title_a")} <span className="r">{t("fb_title_b")}</span>
      </h2>
      <p className="fb-sub">
        {t("fb_sub")}
      </p>

      <div className="fb-grid">
        <a className="fb-card" href="https://wa.me/+6288987127671" target="_blank" rel="noreferrer">
          <div className="fb-stars complain"><span>☆☆☆☆</span><span className="filled">★</span></div>
          <h3>{t("fb_c1_h")}</h3>
          <p>{t("fb_c1_p")}</p>
          <span className="fb-cta">{t("fb_c1_cta")} <span className="arr">↗</span></span>
        </a>

        <a className="fb-card primary" href="https://g.page/r/CZpcFedoGOxKEAE/review" target="_blank" rel="noreferrer">
          <div className="fb-stars love">★★★★★</div>
          <h3>{t("fb_c2_h")}</h3>
          <p>{t("fb_c2_p")}</p>
          <span className="fb-cta">{t("fb_c2_cta")} <span className="arr">↗</span></span>
        </a>

        <a className="fb-card" href="https://forms.gle/kEvTuhfnYaoqoU6j9" target="_blank" rel="noreferrer">
          <div className="fb-stars suggest">↑↑↑</div>
          <h3>{t("fb_c3_h")}</h3>
          <p>{t("fb_c3_p")}</p>
          <span className="fb-cta">{t("fb_c3_cta")} <span className="arr">↗</span></span>
        </a>
      </div>

      {scrapOn && (
        <window.ScrapLayer
          notes={[
            { text: "↑ google review helps most", left: "44%", bottom: "32px", rotate: -3, fontSize: 18, red: true },
          ]}
        />
      )}
    </section>
  );
}



// ============================================================
// OPEN STATUS — live indicator showing whether the cafe is open
// ============================================================
function OpenStatus({ compact = false, lang = "en" }) {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    // Update every 30 seconds so the dot moves smoothly
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  // Bali = Asia/Makassar = UTC+8
  const baliDate = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
  const h = baliDate.getHours();
  const m = baliDate.getMinutes();
  const minutes = h * 60 + m;
  const OPEN = 8 * 60;    // 08:00
  const CLOSE = 23 * 60;  // 23:00
  const isOpen = minutes >= OPEN && minutes < CLOSE;
  // Progress 0..1 along the open window
  let progress;
  if (minutes < OPEN) progress = 0;
  else if (minutes >= CLOSE) progress = 1;
  else progress = (minutes - OPEN) / (CLOSE - OPEN);
  const nowLabel = `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
  return (
    <span className={`open-status ${isOpen ? "is-open" : "is-closed"} ${compact ? "is-compact" : ""}`} aria-live="polite">
      <span className="open-state">
        <span className="open-dot" aria-hidden="true"></span>
        {T(lang)(isOpen ? "open_now" : "closed_now")}
      </span>
      <span className="open-edge">08:00</span>
      <span className="open-track" aria-hidden="true">
        <span className="open-track-fill" style={{ width: `${(progress * 100).toFixed(1)}%` }}></span>
        <span className="open-pin" style={{ left: `${(progress * 100).toFixed(1)}%` }}>
          <span className="open-pin-label">{nowLabel}</span>
        </span>
      </span>
      <span className="open-edge">23:00</span>
    </span>
  );
}
window.OpenStatus = OpenStatus;


// ============================================================
// REVIEWS BADGE — Google rating + 1426 reviews + link
// ============================================================
function ReviewsBadge() {
  return (
    <a className="rev-badge" href="https://g.page/r/CZpcFedoGOxKEAE/review" target="_blank" rel="noreferrer">
      <span className="rev-stars" aria-hidden="true">★★★★★</span>
      <div className="rev-meta">
        <b>4.7</b>
        <span> on Google</span>
        <span className="rev-count">1,426+ reviews</span>
      </div>
      <span className="rev-arr" aria-hidden="true">↗</span>
    </a>
  );
}
window.ReviewsBadge = ReviewsBadge;


// ============================================================
// PROMOS — loyalty / time-based offers
// ============================================================
function PromosSection({ scrapOn, lang }) {
  const ref = window.useReveal();
  const promos = (window.CONTENT && window.CONTENT.promos) || [];
  const t = T(lang);
  return (
    <section id="promos" className="s-section promos-sec reveal" ref={ref} data-screen-label="05 promos">
      <div className="s-label">
        <span className="dot"></span>{t("promo_label")}
      </div>
      <h2 className="promos-title">{t("promo_title_a")} <span className="r">{t("promo_title_b")}</span></h2>
      <p className="promos-sub">{t("promo_sub")}</p>

      <div className="promos-grid">
        {promos.map((p, i) => (
          <div key={i} className={`promo-card ${p.style && p.style !== "default" ? p.style : ""}`}>
            <div className="promo-tag">{window.loc(p, "tag", lang)}</div>
            <h3 dangerouslySetInnerHTML={{ __html: (window.loc(p, "title", lang) || "").replace(/-30%|−30%/g, '<span class="r">−30%</span>').replace(/free$/i, '<span class="r">free</span>') }}/>
            <p>{window.loc(p, "body", lang)}</p>
          </div>
        ))}
      </div>

      {scrapOn && (
        <window.ScrapLayer
          notes={[
            { text: t("promo_note"), left: "44%", bottom: "32px", rotate: -3, fontSize: 18, red: true },
          ]}
        />
      )}
    </section>
  );
}
window.PromosSection = PromosSection;


// ============================================================
// FAQ — quick answers to common visitor questions
// ============================================================
const FAQ_DEFAULT = [
  { q: "Good for working or meeting?", a: "Yes. WiFi, outlets at most tables, room for solo work and small meet-ups alike." },
  { q: "Vegetarian options?",    a: "Many. Most breakfast, salad, pasta, bakery and pizza items have plant-based versions." },
  { q: "WiFi?",                  a: "Free fast WiFi. Outlets at most tables." },
  { q: "Parking?",               a: "Free parking on-site." },
];

const faqData = () => (window.CONTENT && window.CONTENT.faq) || FAQ_DEFAULT;

function FAQSection({ scrapOn, lang }) {
  const FAQ_DATA = faqData();
  const t = T(lang);
  const ref = window.useReveal();
  const [openIdx, setOpenIdx] = React.useState(0);
  return (
    <section id="faq" className="s-section faq-sec reveal" ref={ref} data-screen-label="09 faq">
      <div className="s-label">
        <span className="dot"></span>{t("faq_label")}
      </div>
      <h2 className="faq-title">{t("faq_title_a")} <span className="r">{t("faq_title_b")}</span></h2>

      <div className="faq-list">
        {FAQ_DATA.map((item, i) => (
          <button
            key={i}
            className={`faq-row ${openIdx === i ? "is-open" : ""}`}
            onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
            aria-expanded={openIdx === i}
          >
            <span className="faq-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="faq-q">{window.loc(item, "q", lang)}</span>
            <span className="faq-toggle" aria-hidden="true">{openIdx === i ? "−" : "+"}</span>
            <span className="faq-a">{window.loc(item, "a", lang)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
window.FAQSection = FAQSection;


// ============================================================
// FOOTER
// ============================================================
function FooterSection({ lang }) {
  const ref = window.useReveal();
  const t = window.T(lang || "en");
  return (
    <section id="footer" className="foot-sec reveal" ref={ref} data-screen-label="09 footer">
      <div className="brand-label">
        <b>09 / Footer</b> &nbsp; — &nbsp; {t("foot_label")}
      </div>

      <div className="foot-mark">
        SIGNA<span className="r">.</span>
      </div>

      <div className="foot-links">
        <a className="foot-row" href="https://www.instagram.com/signa.cafe/" target="_blank" rel="noreferrer">
          <span className="lbl">{t("loc_ig_lbl")}</span><span className="val">@signa.cafe</span>
        </a>
        <a className="foot-row" href="https://wa.me/+6289654027190" target="_blank" rel="noreferrer">
          <span className="lbl">{t("loc_wa_lbl")}</span><span className="val">+62 896 540 27 190</span>
        </a>
        <a className="foot-row" href="mailto:mail@signa.cafe">
          <span className="lbl">{t("foot_email_lbl")}</span><span className="val">mail@signa.cafe</span>
        </a>
        <a className="foot-row" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
          <span className="lbl">{t("foot_order_lbl")}</span><span className="val">signa.dishi.rest ↗</span>
        </a>
        <a className="foot-row" href={window.sitePageUrl("/stories", lang)}>
          <span className="lbl">{t("nav_stories")}</span><span className="val">signa.cafe/stories ↗</span>
        </a>
        <div className="foot-row">
          <span className="lbl">{t("foot_loc_lbl")}</span><span className="val">{t("foot_loc_val")}</span>
        </div>
        <div className="foot-row">
          <span className="lbl">©</span><span className="val">{t("foot_copy")}</span>
        </div>
      </div>

      <div className="foot-bottom">
        <span>{t("foot_tagline")}</span>
        <span>{t("hero_tag_eat")} {t("hero_tag_meet")} {t("hero_tag_create")}</span>
      </div>
    </section>);

}

// ============================================================
// SECTION RAIL — sticky numbered side navigation (desktop)
// ============================================================
const RAIL_SECTIONS = [
  { num: "01", id: "hero",       label: "Home" },
  { num: "02", id: "brand",      label: "Brand" },
  { num: "03", id: "feedback",   label: "Contact" },
  { num: "04", id: "menu",       label: "Menu" },
  { num: "05", id: "promos",     label: "Perks" },
  { num: "06", id: "signature",  label: "Signature" },
  { num: "07", id: "experience", label: "Place" },
  { num: "08", id: "order",      label: "Order" },
  { num: "09", id: "faq",        label: "FAQ" },
  { num: "10", id: "location",   label: "Find us" },
];
function SectionRail({ active = 0 }) {
  const onJump = (id) => (e) => {
    e.preventDefault();
    document.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <nav className="section-rail" aria-label="Sections">
      <ul>
        {RAIL_SECTIONS.map((s, i) => (
          <li key={s.id} className={i === active ? "active" : ""}>
            <a href={`#${s.id}`} onClick={onJump(s.id)} title={s.label}>
              <span className="rail-num">{s.num}</span>
              <span className="rail-line" aria-hidden="true"></span>
              <span className="rail-label">{s.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
window.SectionRail = SectionRail;
window.RAIL_SECTIONS = RAIL_SECTIONS;


// ============================================================
// BOTTOM STICKY CTA
// ============================================================
function BottomCTA({ lang }) {
  const tStr = window.T(lang || "en");
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const onScroll = () => {
      // Hide on hero + footer; visible otherwise
      const hero = document.getElementById("hero");
      const footer = document.getElementById("footer");
      const sy = window.scrollY;
      const hh = hero ? hero.offsetHeight : 600;
      const fh = footer ? footer.offsetTop : Infinity;
      const inHero = sy < hh - 100;
      const inFooter = sy > fh - 200;
      setHidden(inHero || inFooter);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`bottom-cta ${hidden ? "hidden" : ""}`} aria-hidden={hidden}>
      <a className="b-logo" href="#hero" aria-label="Top"
      onClick={(e) => {e.preventDefault();window.scrollTo({ top: 0, behavior: "smooth" });}}>
        <span className="star-bs" aria-hidden="true"></span>
      </a>
      <a className="b-btn red"
      href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
        MENU →
      </a>
      <a className="b-btn"
      href="#feedback"
      onClick={(e) => {e.preventDefault();document.querySelector("#feedback")?.scrollIntoView({ behavior: "smooth" });}}>
        {tStr("bottom_tell")}
      </a>
    </div>);

}


// ============================================================
// MULTI-PAGE SHELL COMPONENTS (from v2 bundle)
// ============================================================
function PageHero({ ix, kicker, titleA, titleB, sub }) {
  const ref = window.useReveal();
  return (
    <section className="page-hero reveal" ref={ref} data-screen-label={`${ix} ${kicker}`}>
      <div className="s-label"><span className="dot"></span><span className="ix">{ix}</span> {kicker}</div>
      <h1 className="page-hero-title">{titleA} <span className="r">{titleB}</span></h1>
      {sub && <p className="page-hero-sub">{sub}</p>}
    </section>
  );
}

function ProseSection({ id, ix, label, titleA, titleB, lead, paras = [], dark = false, heading: Heading = "h2" }) {
  const ref = window.useReveal();
  return (
    <section id={id} className={`s-section prose-sec reveal ${dark ? "is-dark" : ""}`} ref={ref} data-screen-label={`${ix} ${label}`}>
      <div className="s-label">
        <span className="dot"></span><span className="ix">{ix}</span> {label}
      </div>
      <Heading className="prose-title">{titleA} <span className="r">{titleB}</span></Heading>
      {lead && <p className="prose-lead">{lead}</p>}
      <div className="prose-body">
        {paras.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </section>
  );
}

function NavCards() {
  const cards = [
    { href: "menu.html",  num: "01", title: "Menu",      sub: "Coffee, pizza, pasta, all-day breakfast", arr: "→" },
    { href: "about.html", num: "02", title: "The place", sub: "Who we are & the room itself",            arr: "→" },
    { href: "visit.html", num: "03", title: "Visit",     sub: "Hours, map, FAQ & contact",               arr: "→" },
  ];
  const ref = window.useReveal();
  return (
    <section id="explore" className="s-section navcards-sec reveal" ref={ref} data-screen-label="explore">
      <div className="s-label"><span className="dot"></span><span className="ix">→</span> Explore</div>
      <div className="navcards-grid">
        {cards.map((c) => (
          <a key={c.href} className="navcard" href={c.href}>
            <span className="navcard-num">{c.num}</span>
            <span className="navcard-title">{c.title}</span>
            <span className="navcard-sub">{c.sub}</span>
            <span className="navcard-arr" aria-hidden="true">{c.arr}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

// ============================================================
// FULL MENU CTA — sits below the menu grid pointing visitors to
// the real, full live menu on signa.dishi.rest (the on-site sample
// is intentionally short and curated).
// ============================================================
function FullMenuCTA({ lang }) {
  const t = window.T(lang || "en");
  return (
    <section className="s-section fullmenu-cta-sec" data-screen-label="full menu cta">
      <a className="fullmenu-cta" href="https://signa.dishi.rest/" target="_blank" rel="noreferrer">
        <span className="fullmenu-kicker">{t("fullmenu_kicker")}</span>
        <span className="fullmenu-main">
          <span>{t("fullmenu_cta")}</span>
          <span className="fullmenu-arr" aria-hidden="true">→</span>
        </span>
        <span className="fullmenu-note">{t("fullmenu_note")}</span>
      </a>
    </section>
  );
}

// Export to window
Object.assign(window, {
  SignaHeader, HeroSection, BrandSection, MenuSection, SignatureSection,
  ExperienceSection, OrderSection, LocationSection, FeedbackSection,
  FooterSection, BottomCTA,
  // Multi-page shell extras
  PageHero, ProseSection, NavCards, FullMenuCTA
});
