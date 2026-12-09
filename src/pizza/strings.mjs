// Text of the pizza page (/pizza) in the three site languages.
// *word* is painted brand red in titles. Prices and hours: docs/agents/pizza.md, «Факты».
// Indonesian is waiting for a native speaker check (TASKS.md).
export const LANGS = ['en', 'ru', 'id'];

export const STRINGS = {
  en: {
    title: 'Pizza at Signa Cafe, Nusa Dua | How We Make Our Margherita',
    description: 'We make our own pizza dough with Italian flour. Scroll to watch a ball of dough become a Margherita. Pizza is served daily from 14:00 to 23:00.',
    dish: 'Margherita pizza',
    dishText: 'Tomato sauce, mozzarella, basil and olive oil on house-made dough.',
    callouts: ['Italian flour', 'Tomato sauce', 'Mozzarella', 'Basil', 'Olive oil'],
    note: 'soon to be a Margherita',
    alts: ['Ball of pizza dough', 'Pizza base before the toppings', 'Margherita with sauce, mozzarella and basil before baking', 'Baked Margherita', 'Baked Margherita'],
    c1: { label: 'Pizza · daily from 14:00', title: 'Our pizza starts *with the dough*', text: 'We make our own dough with Italian flour. Scroll down to watch a ball of dough turn into a Margherita.', order: 'Order pizza →', menu: 'Menu' },
    c2: { label: 'Dough', title: 'One ball, one pizza', text: 'Each ball makes one base: thin in the middle, with a rim around the edge.' },
    c3: { label: 'Toppings', title: 'Just *four* ingredients', text: 'A Margherita has only tomato sauce, mozzarella, basil and olive oil. With so little on top, a weak dough or a watery sauce has nowhere to hide. That’s why people judge a pizzeria by its Margherita.' },
    c4: { label: 'Oven', title: 'We bake *from 2 pm*', text: 'Pizza is on the menu every day from 14:00 to 23:00. Last orders at 22:30.', facts: [['14:00–23:00', 'Pizza on the menu'], ['22:30', 'Last orders']] },
    c5: { label: 'Served', title: 'Your Margherita is ready', price: '65,000 IDR', more: 'Also on the menu', chips: ['Pepperoni', 'Hawaiian', 'Caesar', 'Chicken & broccoli', 'Banana & Nutella'], text: 'There’s also a Solo size: a small pizza for one.', order: 'Order online →', menu: 'Full menu', story: 'Where the Margherita comes from →' },
  },
  ru: {
    title: 'Пицца в Signa Cafe, Нуса Дуа | Как мы готовим «Маргариту»',
    description: 'Тесто делаем сами на итальянской муке. Листайте страницу и смотрите, как шар теста становится «Маргаритой». Пиццу печём каждый день с 14:00 до 23:00.',
    dish: 'Пицца «Маргарита»',
    dishText: 'Томатный соус, моцарелла, базилик и оливковое масло на тесте нашего замеса.',
    callouts: ['Итальянская мука', 'Томатный соус', 'Моцарелла', 'Базилик', 'Оливковое масло'],
    note: 'скоро это будет «Маргарита»',
    alts: ['Шар теста для пиццы', 'Основа для пиццы', '«Маргарита» с соусом, моцареллой и базиликом перед выпечкой', 'Готовая «Маргарита»', 'Готовая «Маргарита»'],
    c1: { label: 'Пицца · каждый день с 14:00', title: 'Наша пицца начинается *с теста*', text: 'Тесто делаем сами, на итальянской муке. Листайте вниз: покажем, как из шара теста получается «Маргарита».', order: 'Заказать пиццу →', menu: 'Меню' },
    c2: { label: 'Тесто', title: 'Один шар — одна пицца', text: 'Из каждого шара получается основа: тонкая середина и бортик по краю.' },
    c3: { label: 'Начинка', title: 'Всего *четыре* продукта', text: 'В «Маргарите» только томатный соус, моцарелла, базилик и оливковое масло. Спрятать неудачное тесто или водянистый соус здесь не за чем, поэтому по «Маргарите» и судят о пиццерии.' },
    c4: { label: 'Печь', title: 'Печём *с двух* часов дня', text: 'Пиццу готовим каждый день с 14:00 до 23:00. Последний заказ принимаем в 22:30.', facts: [['14:00–23:00', 'Пицца в меню'], ['22:30', 'Последний заказ']] },
    c5: { label: 'К столу', title: 'Маргарита готова', price: '65 000 IDR', more: 'Ещё в меню', chips: ['Пепперони', 'Гавайская', 'Цезарь', 'Курица и брокколи', 'Банан и Nutella'], text: 'Есть размер Solo: небольшая пицца на одного.', order: 'Заказать онлайн →', menu: 'Всё меню', story: 'Откуда взялась «Маргарита» →' },
  },
  id: {
    title: 'Pizza di Signa Cafe Nusa Dua | Cara Kami Membuat Margherita',
    description: 'Adonan pizza kami buat sendiri dari tepung Italia. Gulir halaman ini untuk melihat satu bola adonan menjadi Margherita. Pizza tersedia setiap hari pukul 14.00–23.00.',
    dish: 'Pizza Margherita',
    dishText: 'Saus tomat, mozzarella, daun basil, dan minyak zaitun di atas adonan buatan sendiri.',
    callouts: ['Tepung Italia', 'Saus tomat', 'Mozzarella', 'Daun basil', 'Minyak zaitun'],
    note: 'sebentar lagi jadi Margherita',
    alts: ['Bola adonan pizza', 'Kulit pizza sebelum diberi topping', 'Margherita dengan saus, mozzarella, dan daun basil sebelum dipanggang', 'Margherita yang sudah matang', 'Margherita yang sudah matang'],
    c1: { label: 'Pizza · setiap hari mulai 14.00', title: 'Pizza kami dimulai *dari adonan*', text: 'Adonannya kami buat sendiri dari tepung Italia. Gulir ke bawah dan lihat bagaimana satu bola adonan menjadi Margherita.', order: 'Pesan pizza →', menu: 'Menu' },
    c2: { label: 'Adonan', title: 'Satu bola, satu pizza', text: 'Dari setiap bola adonan kami buat satu kulit pizza: tipis di tengah, dengan pinggiran yang lebih tebal.' },
    c3: { label: 'Topping', title: 'Hanya *empat* bahan', text: 'Margherita hanya berisi saus tomat, mozzarella, daun basil, dan minyak zaitun. Dengan topping sesedikit ini, adonan yang kurang bagus atau saus yang encer langsung ketahuan. Karena itu, pizzeria biasanya dinilai dari Margherita-nya.' },
    c4: { label: 'Oven', title: 'Pizza siap *mulai pukul 14.00*', text: 'Pizza tersedia setiap hari pukul 14.00–23.00. Pesanan terakhir pukul 22.30.', facts: [['14.00–23.00', 'Pizza tersedia'], ['22.30', 'Pesanan terakhir']] },
    c5: { label: 'Siap disajikan', title: 'Margherita sudah siap', price: 'Rp65.000', more: 'Pizza lain di menu', chips: ['Pepperoni', 'Hawaiian', 'Caesar', 'Ayam brokoli', 'Pisang Nutella'], text: 'Ada juga ukuran Solo, pizza kecil untuk satu orang.', order: 'Pesan online →', menu: 'Menu lengkap', story: 'Asal-usul Margherita →' },
  },
};
