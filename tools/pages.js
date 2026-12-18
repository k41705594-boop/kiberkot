// Собирает страницы ниш, /privacy/ и sitemap.xml из блоков главной (index.html).
// Стили, шапка, «Как работаем», отзывы, форма, квиз и скрипт берутся из index.html
// по меткам <!--[name]-->…<!--[/name]-->, поэтому после правок главной запустите:
//   node tools/pages.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://xn--90aogcl.site';
const SRC = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const blk = n => { const m = SRC.match(new RegExp('<!--\\[' + n + '\\]-->([\\s\\S]*?)<!--\\[/' + n + '\\]-->')); if (!m) throw new Error('нет блока ' + n); return m[1].trim(); };
const B = Object.fromEntries(['fonts', 'css', 'metrika', 'nav', 'reviews', 'process', 'final', 'fx'].map(n => [n, blk(n)]));
B.nav = B.nav.replace('href="#top"', 'href="/"').replace(/href="#(prices|about|why|seo)"/g, 'href="/#$1"');

const W = {
  refresh: ['https://rsspa.ru/', 'refresh-space.jpg', 'Refresh space', 'Массажный салон · онлайн-запись', 'rsspa.ru'],
  hobbes: ['https://k41705594-boop.github.io/hobbes-barbershop/', 'hobbes-barbershop.jpg', 'Hobbes', 'Барбершоп · запись к барберу', 'hobbes — барбершоп'],
  aiza: ['https://xn--80aauh.site/', 'aiza-atelier.jpg', 'Айза', 'Ателье', 'айза.site'],
  podk: ['https://k41705594-boop.github.io/podkabluchnik/', 'podkabluchnik.jpg', 'Подкаблучник', 'Ремонт обуви', 'подкаблучник'],
  pudra: ['https://k41705594-boop.github.io/pudra-cakes/', 'pudra-cakes.jpg', 'ПУДРА', 'Кондитерская', 'пудра'],
  chuy: ['https://k41705594-boop.github.io/masterskaya-chuykova/', 'masterskaya-chuykova.jpg', 'Мастерская на Чуйкова', 'Ателье, обувь, ключи', 'на чуйкова'],
};

const P = [
 {slug:'sayt-dlya-salona-krasoty', h:'Сайт для салона красоты', q:'сайт для салона красоты', svc:'Сайт с записью',
  lead:'Онлайн-запись к мастеру, прайс, фото работ и отзывы. Клиентки записываются сами — даже ночью.',
  items:['Онлайн-запись к мастеру и на услугу','Прайс по категориям: волосы, ногти, брови','Портфолио работ каждого мастера','Отзывы клиентов','Акции и сертификаты','Кнопки WhatsApp и Telegram'],
  price:'10 000', note:'лендинг · с онлайн-записью — от 20 000 ₽', term:'3–5 дней', works:['refresh','hobbes','aiza'],
  faq:[['Можно ли записываться к конкретному мастеру?','Да: клиент выбирает мастера, услугу и свободное время, а вам приходит уведомление.'],['Как менять цены?','Покажем, как это сделать, или напишите нам — поменяем сами. Первые 30 дней после запуска правки бесплатны.']]},
 {slug:'sayt-dlya-barbershopa', h:'Сайт для барбершопа', q:'сайт для барбершопа', svc:'Сайт с записью',
  lead:'Стильный сайт с записью к барберу, ценами и фото стрижек. Без шаблонов — под характер вашего места.',
  items:['Запись к барберу на время','Цены: стрижка, борода, комплекс','Фото стрижек и интерьера','Карточки барберов','Отзывы гостей','Кнопка «Позвонить» и маршрут'],
  price:'10 000', note:'лендинг · с записью к барберу — от 20 000 ₽', term:'3–5 дней', works:['hobbes','refresh','podk'],
  faq:[['Подойдёт, если барберов несколько?','Да, у каждого свои услуги, расписание и фото работ.'],['Можно связать с ботом в Telegram?','Да, бот для записи — от 5 000 ₽, работает вместе с сайтом.']]},
 {slug:'sayt-dlya-manikyura', h:'Сайт для мастера маникюра', q:'сайт для мастера маникюра', svc:'Лендинг',
  lead:'Личная страница мастера: прайс, работы, отзывы и запись. Удобнее, чем переписка в директе.',
  items:['Запись на свободное окошко','Прайс: маникюр, педикюр, дизайн','Галерея работ','Отзывы клиенток','Адрес и как добраться','Кнопки мессенджеров'],
  price:'10 000', note:'лендинг · с онлайн-записью — от 20 000 ₽', term:'2–3 дня', works:['refresh','hobbes','aiza'],
  faq:[['Мне нужен целый сайт?','Часто хватает лендинга — одной страницы от 10 000 ₽. Подскажем, когда покажем демо.'],['Можно взять фото из соцсетей?','Да, просто пришлите ссылку или сами фото — перенесём.']]},
 {slug:'sayt-dlya-avtoservisa', h:'Сайт для автосервиса', q:'сайт для автосервиса', svc:'Сайт для бизнеса',
  lead:'Услуги и цены, запись на ремонт, заявка с описанием поломки. Клиент сразу понимает, сколько стоит и когда приехать.',
  items:['Запись на ремонт и ТО','Цены по видам работ','Заявка с описанием поломки','Фото бокса и работ','Отзывы клиентов','Маршрут и часы работы'],
  price:'10 000', note:'лендинг · сайт из нескольких разделов — от 15 000 ₽', term:'3–5 дней', works:['podk','chuy','hobbes'],
  faq:[['Куда приходят заявки?','Сразу вам на почту; в заявке — имя, телефон и что случилось с машиной.'],['Найдут ли нас в поиске?','Настраиваем заголовки, описания и разметку под запросы вроде «автосервис + район». Первое место никто честно не гарантирует, но основу закладываем сразу.']]},
 {slug:'sayt-dlya-remonta-obuvi', h:'Сайт для мастерской по ремонту обуви', q:'сайт для ремонта обуви', svc:'Сайт для бизнеса',
  lead:'Цены на ремонт, фото «до и после», заявка на оценку. Такие мастерские мы уже делали — посмотрите примеры ниже.',
  items:['Прайс по видам ремонта','Фото «до / после»','Заявка на оценку ремонта','Сроки ремонта','Ключи и другие услуги','Адрес и часы работы'],
  price:'10 000', note:'лендинг · сайт из нескольких разделов — от 15 000 ₽', term:'3–5 дней', works:['podk','chuy','aiza'],
  faq:[['Есть пример?','Да — «Подкаблучник» и «Мастерская на Чуйкова» в разделе работ, откройте с телефона.'],['А если после запуска что-то сломается?','Если по нашей вине — исправим бесплатно в любой момент. Первые 30 дней бесплатно меняем тексты, цены и фото.']]},
 {slug:'sayt-dlya-konditerskoy', h:'Сайт для кондитерской', q:'сайт для кондитерской', svc:'Каталог или магазин',
  lead:'Каталог тортов и десертов с ценами, заказ в пару касаний, доставка и самовывоз.',
  items:['Каталог с фото и ценами','Торты на заказ: начинки, вес, дата','Заявка или корзина с оплатой','Доставка и самовывоз','Уведомления о заказах','Отзывы покупателей'],
  price:'10 000', note:'лендинг · каталог — от 25 000 ₽ · магазин с оплатой — от 30 000 ₽', term:'от 3 дней', works:['pudra','refresh','hobbes'],
  faq:[['Если товаров мало?','Начните с лендинга от 10 000 ₽ — каталог можно добавить позже.'],['Смогу ли я сама менять цены и позиции?','Да, для каталогов и магазинов делаем простую панель управления.']]},
 {slug:'sayt-dlya-massazhista', h:'Сайт для массажиста', q:'сайт для массажиста', svc:'Сайт с записью',
  lead:'Виды массажа, цены, абонементы и онлайн-запись. Сайт, которому доверяют с первого экрана.',
  items:['Виды массажа и длительность','Цены и абонементы','Онлайн-запись','Сертификаты и образование','Отзывы клиентов','Подарочные сертификаты'],
  price:'10 000', note:'лендинг · с онлайн-записью — от 20 000 ₽', term:'2–5 дней', works:['refresh','hobbes','aiza'],
  faq:[['Работаю на дому — подойдёт?','Да, укажем район и как добраться, а точный адрес — после записи.'],['Есть пример?','Да — сайт массажного салона Refresh space (rsspa.ru) в разделе работ.']]},
 {slug:'bot-dlya-zapisi-klientov', h:'Бот для записи клиентов в Telegram', q:'бот для записи клиентов', svc:'Telegram-бот',
  lead:'Клиент сам выбирает услугу и время, бот напоминает о визите. Вы больше не переписываетесь часами.',
  items:['Выбор услуги, мастера и времени','Напоминание о визите','Перенос и отмена записи','Уведомления вам о каждой записи','Ответы на частые вопросы','Работает круглосуточно'],
  price:'5 000', note:'бот · вместе с сайтом записей больше', term:'2–4 дня', works:['refresh','hobbes','podk'],
  faq:[['Нужен ли сайт?','Нет, бот работает сам. Но вместе с сайтом клиентам проще вас найти.'],['Сложно ли пользоваться?','Нет: клиент нажимает кнопки, вы видите записи в Telegram.']]},
 {slug:'zakazat-lending', h:'Заказать лендинг для бизнеса', q:'заказать лендинг', svc:'Лендинг',
  lead:'Одна продающая страница под услугу или акцию за 2–3 дня. Текст, дизайн и форма заявки — под ключ.',
  items:['Продающий текст — пишем сами','Дизайн без шаблонов','Удобно с телефона','Форма заявки — сразу вам на почту','Быстрая загрузка','Подключение домена'],
  price:'10 000', note:'лендинг под ключ', term:'2–3 дня', works:['aiza','podk','refresh'],
  faq:[['Чем лендинг отличается от сайта?','Лендинг — одна страница под одну задачу. Сайт — несколько разделов.'],['Можно потом расширить?','Да, лендинг можно превратить в полный сайт — доплачиваете только разницу в работе.']]},
 {slug:'sayt-vizitka', h:'Сайт-визитка для бизнеса', q:'сайт-визитка', svc:'Лендинг',
  lead:'Кто вы, что делаете, сколько стоит и как связаться — на одной красивой странице. Чтобы клиенту было куда прислать ссылку.',
  items:['О вас и ваших услугах','Цены','Фото работ','Контакты и карта','Кнопки мессенджеров','Ваш домен'],
  price:'10 000', note:'одна страница · несколько разделов — от 15 000 ₽', term:'2–3 дня', works:['aiza','chuy','podk'],
  faq:[['Сколько стоит домен?','Примерно 500–900 ₽ в год, поможем выбрать и подключить. Домен оформляется на вас.'],['Есть ли ежемесячная плата?','Нет. Сайт оплачивается один раз, хостинг бесплатный.']]},
];

const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const head = (title, desc, url, ld) => `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/img/og.png"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="BLINK">
<meta name="theme-color" content="#0b0a09">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="512x512" href="/img/icon-512.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}${B.fonts}
${B.css}
${B.metrika}
</head>
<body id="top">
`;
const shot = (k, hero) => { const w = W[k]; return `<div class="shot${hero ? ' s1' : ''}"><div class="tb"><i></i><i></i><i></i><span>${w[4]}</span></div><img src="/img/${w[1]}" width="1200" height="750" alt="${hero ? '' : 'Сайт: ' + esc(w[2])}"${hero ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></div>`; };

const page = p => {
  const url = `${SITE}/${p.slug}/`, title = `${p.h} — от ${p.price} ₽, оплата после приёмки | BLINK`;
  const desc = `${p.h} под ключ: ${p.lead.split('.')[0].toLowerCase()}. От ${p.price} ₽, срок ${p.term}. Сначала бесплатное демо — оплата только после приёмки.`;
  const COMMON = [['Правда без предоплаты?', 'Да. Мы бесплатно собираем демо вашего сайта и присылаем ссылку. Понравилось — доводим до запуска, и вы платите после приёмки. Не понравилось — вы ничего не должны.'], ['Вы работаете только в Москве?', 'Мы в Москве, но работаем онлайн с любым городом: созвон, демо по ссылке, запуск — всё удалённо.']];
  const faq = [...p.faq, ...COMMON];
  const ld = {"@context":"https://schema.org","@graph":[
    {"@type":"Service","name":p.h,"serviceType":p.q,"url":url,"areaServed":"RU","provider":{"@type":"Organization","name":"BLINK","url":SITE+'/',"telephone":"+79168899364"},
     "offers":{"@type":"Offer","price":p.price.replace(/\s/g,''),"priceCurrency":"RUB"}},
    {"@type":"FAQPage","mainEntity":faq.map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))},
    {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"BLINK","item":SITE+'/'},{"@type":"ListItem","position":2,"name":p.h,"item":url}]}]};
  return head(title, desc, url, ld) + `
${B.nav}

<section class="hero nh dark sec">
  <div class="wrap g">
    <div>
      <p class="crumb"><a href="/">BLINK</a> / ${esc(p.h)}</p>
      <h1>${esc(p.h)} — <span class="red">оплата после приёмки</span></h1>
      <p class="sub">${esc(p.lead)} Сначала бесплатно собираем демо вашего сайта — платите, только если понравилось.</p>
      <div class="pb"><b><small>от</small>${p.price} ₽</b><span>${esc(p.note)} · срок ${p.term}</span></div>
      <div class="cta">
        <a class="btn hot" href="#order" data-svc="${p.svc}">Получить демо бесплатно <span class="ar">→</span></a>
        <a class="btn gh" href="#quiz">Рассчитать стоимость за 1 минуту</a>
      </div>
      <p class="mic">Без предоплаты · цена и срок фиксируются до старта · на связи ежедневно 9:00–22:00</p>
    </div>
    <div class="vis" aria-hidden="true">
      <div class="chk"><b>Счёт BLINK</b><div><span>Демо сайта</span><span>0 ₽</span></div><div><span>Предоплата</span><span>0 ₽</span></div><div><span>Правки до запуска</span><span>0 ₽</span></div><div class="t"><span>Оплата</span><span>после приёмки</span></div></div>
      ${shot(p.works[0], true)}
    </div>
  </div>
  <div class="wrap"><div class="facts">
    <div><b>0 ₽</b><span>предоплаты: платите только за принятый сайт</span></div>
    <div><b>${p.term}</b><span>от первого разговора до запуска</span></div>
    <div><b>от ${p.price} ₽</b><span>цена фиксируется до старта и не растёт</span></div>
    <div><b>Всё ваше</b><span>сайт, домен и доступы оформлены на вас</span></div>
  </div></div>
</section>

<section class="sec paper">
  <div class="wrap">
    <div class="hd rv"><div><span class="eb">Что будет</span><h2 class="h2">Что получит ваш клиент</h2></div><p>Собираем под ваш бизнес: что-то уберём, что-то добавим — обсудим за 15 минут.</p></div>
    <ol class="its rv">${p.items.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
  </div>
</section>

<section class="sec dark" id="works">
  <div class="wrap">
    <div class="hd rv"><div><span class="eb">Работы</span><h2 class="h2">Живые сайты, а&nbsp;не картинки в&nbsp;портфолио</h2></div><p>Откройте любой с телефона — ваш будет работать так же.</p></div>
    <div class="wks n3">
      ${p.works.map(k => { const w = W[k]; return `<a class="wk rv" href="${w[0]}" target="_blank" rel="noopener">${shot(k)}<div class="cp"><div><b>${w[2]}</b><small>${w[3]}</small></div><span class="go">→</span></div></a>`; }).join('\n      ')}
    </div>
    ${B.reviews}
  </div>
</section>

${B.process}

<section class="sec paper" id="faq" style="padding-top:0">
  <div class="wrap fq">
    <div class="l rv"><span class="eb">Вопросы</span><h2 class="h2">Частые вопросы</h2><p>Не нашли свой? Напишите — ответим ежедневно с 9:00 до 22:00.</p><a class="btn blk sm" href="https://wa.me/79168899364" target="_blank" rel="noopener">Спросить в WhatsApp</a></div>
    <div class="rv">
      ${faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

${B.final}

${B.fx}
</body>
</html>
`;
};

const privacy = () => head('Политика конфиденциальности | BLINK', 'Как студия BLINK обрабатывает контактные данные из заявок на сайте.', SITE + '/privacy/', null) + `
${B.nav}
<section class="sec paper" style="padding-top:140px">
  <div class="wrap doc">
    <h1>Политика конфиденциальности</h1>
    <p>Студия BLINK — Расторгуев Кирилл Владиславович, ИНН 540202794098 (далее — «мы») — уважает вашу приватность. Здесь коротко о том, какие данные мы получаем через сайт блинк.site и что с ними делаем.</p>
    <h2>Какие данные мы получаем</h2>
    <ul><li>Имя и номер телефона, которые вы указываете в форме заявки или расчёта стоимости.</li><li>Удобный способ связи и то, что вы сами написали о своём бизнесе.</li><li>Источник перехода на сайт (например, рекламное объявление) и обезличенную статистику посещений, которую собирает Яндекс Метрика с помощью файлов cookie.</li></ul>
    <h2>Зачем</h2>
    <p>Только чтобы связаться с вами по заявке, рассчитать стоимость и сделать сайт. Мы не рассылаем рекламу и не передаём ваши контакты третьим лицам, кроме сервисов, которые технически доставляют заявку нам на почту (FormSubmit) и считают статистику (Яндекс Метрика).</p>
    <h2>Сколько храним</h2>
    <p>Пока идёт работа по заявке и проекту. По вашей просьбе удалим данные раньше.</p>
    <h2>Ваши права</h2>
    <p>Вы можете в любой момент попросить уточнить или удалить свои данные и отозвать согласие на их обработку — напишите или позвоните нам.</p>
    <h2>Контакты</h2>
    <p>Оператор персональных данных — Расторгуев Кирилл Владиславович (студия BLINK), ИНН 540202794098, Москва. Телефон и WhatsApp: <a href="tel:+79168899364">+7 916 889-93-64</a>, Telegram: <a href="https://t.me/blink_studi" target="_blank" rel="noopener">@blink_studi</a>.</p>
    <p style="margin-top:40px"><a class="btn blk sm" href="/" style="text-decoration:none">← На главную</a></p>
  </div>
</section>
${B.final}

${B.fx}
</body>
</html>
`;

for (const p of P) { const d = path.join(ROOT, p.slug); fs.mkdirSync(d, {recursive:true}); fs.writeFileSync(path.join(d,'index.html'), page(p)); }
fs.mkdirSync(path.join(ROOT, 'privacy'), {recursive:true}); fs.writeFileSync(path.join(ROOT, 'privacy', 'index.html'), privacy());
const today = new Date().toISOString().slice(0,10);
fs.writeFileSync(path.join(ROOT,'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>
${P.map(p=>`  <url><loc>${SITE}/${p.slug}/</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT,'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('pages:', P.map(p=>p.slug).join(', '), '+ privacy');
