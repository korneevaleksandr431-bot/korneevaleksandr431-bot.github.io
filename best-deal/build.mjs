import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const properties = JSON.parse(readFileSync(new URL('./properties.json', import.meta.url)));
const channel = 'https://t.me/enjoyprotertymontenegro';
const host = 'https://korneevaleksandr431-bot.github.io/best-deal/';
const escape = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const locales = ['ru', 'en', 'me'];
const cities = {
  Bar: {name:['Бар','Bar','Bar'], text:['Городские квартиры и дома с террасами. Сравните площадь и заявленное расстояние до моря.','City apartments and houses with terraces. Compare floor area and the listed distance to the sea.','Gradski stanovi i kuće sa terasama. Uporedite površinu i navedenu udaljenost od mora.']},
  Sutomore: {name:['Сутоморе','Sutomore','Sutomore'], text:['Посмотрите предложения в Сутоморе, включая дом с участком под ремонт.','Explore Sutomore listings, including a house with a plot in need of renovation.','Pogledajte ponudu u Sutomoru, uključujući kuću sa placem za renoviranje.']},
  Utjeha: {name:['Утеха','Utjeha','Utjeha'], text:['Откройте подборку в Утехе и рассмотрите дом с садом и террасами.','Explore Utjeha and take a closer look at a house with a garden and terraces.','Istražite Utjehu i pogledajte kuću sa vrtom i terasama.']},
};
const sections = {
  catalog:['Каталог','Properties','Nekretnine'], locations:['Локации','Locations','Lokacije'],
  gallery:['Галерея','Galleries','Galerije'], guide:['Гид покупателя','Buyer’s guide','Vodič za kupce'],
  about:['Об агентстве','About','O agenciji'], contact:['Контакты','Contact','Kontakt'],
  saved:['Избранное','Saved properties','Sačuvane nekretnine'],
};
const notes = ['Цены, характеристики и наличие уточняйте по исходной публикации.','Check current prices, specifications and availability with the agency.','Provjerite aktuelne cijene, specifikacije i dostupnost u agenciji.'];
const heroTitle = ['Недвижимость на Адриатике','Property on the Adriatic','Nekretnine na Jadranu'];
const guide = [
  [['Составьте список требований','Define your priorities','Odredite prioritete'],['Укажите бюджет, нужную площадь и допустимое расстояние до моря. Сохраните подходящие карточки, чтобы вернуться к ним позже.','Set a budget and decide how much room you need and how far from the sea you want to be. Save suitable listings to revisit them.','Odredite budžet, potrebnu površinu i udaljenost od mora. Sačuvajte odgovarajuće oglase.']],
  [['Сравните объекты','Compare properties','Uporedite nekretnine'],['Смотрите фотографии и планировку, если она опубликована. Отдельно уточните состояние дома, доступность парковки и что входит в цену.','Check photos and any published floor plans. Ask about condition, parking and what is included in the price.','Pogledajte fotografije i dostupne tlocrte. Pitajte za stanje, parking i šta ulazi u cijenu.']],
  [['Подготовьте вопросы к просмотру','Prepare for a viewing','Pripremite se za obilazak'],['Уточните актуальность объявления и договоритесь о просмотре. Для проверки документов и условий сделки обратитесь к местному специалисту.','Confirm that the listing is current and arrange a viewing. Ask a local specialist to review the documents and terms.','Provjerite aktuelnost oglasa i dogovorite obilazak. Za pregled dokumentacije i uslova obratite se lokalnom stručnjaku.']],
];
const files = [];

for (const [localeIndex, lang] of locales.entries()) {
  const local = choices => choices[localeIndex];
  const text = (...choices) => local(choices);
  const city = name => local(cities[name].name);
  const prefix = lang === 'ru' ? './' : '../';
  const base = lang === 'ru' ? host : host + lang + '/';
  const dir = new URL(prefix === './' ? './' : './' + lang + '/', import.meta.url);
  mkdirSync(dir, {recursive:true});
  const route = id => id === 'index' ? './' : id + '.html';
  const photo = id => prefix + 'assets/listings/' + id + '.jpg';
  const slug = property => 'property-' + property.id.replace('.', '-');
  const album = property => slug(property) + '-gallery';
  const areaRoute = name => 'area-' + name.toLowerCase();
  const price = item => new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-IE').format(item.price) + ' €';
  const type = item => item.type === 'house' ? text('Дом','House','Kuća') : text('Квартира','Apartment','Stan');
  const photosLabel = text('Все фотографии','All photos','Sve fotografije');
  const openLabel = text('Открыть объект','View property','Pogledajte nekretninu');
  const archive = local(notes);
  const breadcrumb = (id,label) => `<a class="crumb" href="${route(id)}">← ${escape(label)}</a>`;
  const button = (href,label,style='button') => `<a class="${style}" href="${href}">${label}</a>`;
  const intro = (title,details='',back='') => `<section class="wrap intro">${back}<h1>${title}</h1>${details ? `<p>${details}</p>` : ''}</section>`;
  const label = id => local(sections[id]);
  const image = (property, className='', eager=false) => `<img class="${className}" src="${photo(property.photos[0])}" alt="${escape(property.title[lang])}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const favorite = property => `<button class="favorite" type="button" data-favorite="${property.id}" aria-pressed="false" aria-label="${text('Добавить в избранное','Save property','Sačuvajte nekretninu')}"><span aria-hidden="true">♡</span></button>`;
  const metrics = property => `<span>${property.area} м²</span><span>${property.sea} ${text('м до моря','m to sea','m do mora')}</span>`;
  const card = property => `<article class="property-card" data-property="${property.id}" data-city="${property.city}" data-type="${property.type}" data-price="${property.price}" data-area="${property.area}">
    <div class="card-media"><a href="${route(slug(property))}" aria-label="${escape(property.title[lang])}">${image(property)}</a>${favorite(property)}</div>
    <div class="card-content"><p class="meta">${city(property.city)} · ${type(property)}</p><h3><a href="${route(slug(property))}">${escape(property.title[lang])}</a></h3>
    <div class="metrics">${metrics(property)}</div><div class="card-bottom"><strong>${price(property)}</strong><a href="${route(slug(property))}" aria-label="${openLabel}: ${escape(property.title[lang])}">↗</a></div></div></article>`;
  const cards = list => `<div class="cards">${list.map(card).join('')}</div>`;
  const cityCards = () => `<div class="location-grid">${Object.keys(cities).map(name => {
    const list = properties.filter(item => item.city === name);
    const cover = name === 'Bar' ? list[1] : list[0];
    return `<a href="${route(areaRoute(name))}" class="location-tile">${image(cover)}<div><h3>${city(name)}</h3><span>${text('Смотреть объекты','View properties','Pogledajte ponudu')} ↗</span></div></a>`;
  }).join('')}</div>`;
  const block = (title,html,action='') => `<section class="wrap section"><div class="section-head"><h2>${title}</h2>${action}</div>${html}</section>`;
  const source = property => channel + '/' + property.post;
  const gallery = (property, limit=property.photos.length) => `<div class="photo-grid" data-album>${property.photos.slice(0,limit).map((id,i)=>`<button type="button" data-photo="${photo(id)}" aria-label="${text('Открыть фото','Open photo','Otvorite fotografiju')} ${i+1}"><img src="${photo(id)}" loading="${i===0?'eager':'lazy'}" alt="${escape(property.title[lang])} · ${i+1}" decoding="async"></button>`).join('')}</div>`;
  const record = (id,title,body,description=archive) => {
    const nav = ['catalog','locations','gallery','about'].map(key=>{
      const active = id === key || (key==='catalog' && id.startsWith('property-') && !id.endsWith('-gallery')) || (key==='locations' && id.startsWith('area-')) || (key==='gallery' && id.endsWith('-gallery'));
      return `<a href="${route(key)}"${active?' aria-current="page"':''}>${label(key)}</a>`;
    }).join('');
    const brand = `<a class="brand" href="${route('index')}" aria-label="Best Deal Real Estate"><strong>BEST DEAL</strong><small>REAL ESTATE · MONTENEGRO</small></a>`;
    const languages = locales.map(other => `<a aria-label="${{ru:'Русский',en:'English',me:'Crnogorski'}[other]}" href="${prefix}${other==='ru'?'':other+'/'}${id==='index'?'':route(id)}"${lang===other?' aria-current="true"':''}>${other.toUpperCase()}</a>`).join('');
    const url = base + (id === 'index' ? '' : route(id));
    writeFileSync(new URL(id+'.html',dir),`<!doctype html>
<html lang="${lang==='me'?'sr-Latn-ME':lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#17358b"><title>${escape(title)} | Best Deal Real Estate</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${url}"><link rel="icon" href="${prefix}assets/logo.png"><link rel="stylesheet" href="${prefix}assets/site.css?v=2"><script src="${prefix}assets/site.js?v=2" defer></script></head>
<body data-save="${text('Добавить в избранное','Save property','Sačuvajte nekretninu')}" data-unsave="${text('Убрать из избранного','Remove saved property','Uklonite iz sačuvanih')}">
<a class="skip" href="#main">${text('К содержанию','Skip to content','Preskočite na sadržaj')}</a>
<header><div class="wrap header-inner">${brand}<button type="button" class="menu-toggle" aria-controls="primary" aria-expanded="false">${text('Меню','Menu','Meni')}</button><nav id="primary" aria-label="${text('Основное меню','Main navigation','Glavna navigacija')}">${nav}<a class="mobile-contact" href="${route('contact')}">${label('contact')}</a></nav><div class="header-end"><div class="languages">${languages}</div><a class="saved-nav" href="${route('saved')}" aria-label="${label('saved')}"><span aria-hidden="true">♡</span></a>${button(route('contact'),text('Связаться','Get in touch','Kontakt'),'button header-contact')}</div></div></header>
<main id="main">${body}</main>
<footer><div class="wrap footer-grid">${brand}<nav aria-label="${text('Разделы сайта','Site sections','Stranice sajta')}">${Object.keys(sections).map(key=>`<a href="${route(key)}">${label(key)}</a>`).join('')}</nav><div><a href="${channel}" target="_blank" rel="noopener">Telegram ↗</a><p>${archive}</p></div></div></footer>
<dialog id="viewer" aria-label="${text('Просмотр фотографий','Photo viewer','Pregled fotografija')}"><div class="viewer-toolbar"><output id="photo-count" aria-live="polite"></output><button type="button" data-close aria-label="${text('Закрыть','Close','Zatvorite')}">×</button></div><div class="viewer-stage"><button type="button" data-step="-1" aria-label="${text('Предыдущее фото','Previous photo','Prethodna fotografija')}">‹</button><img id="viewer-image" alt=""><button type="button" data-step="1" aria-label="${text('Следующее фото','Next photo','Sljedeća fotografija')}">›</button></div></dialog>
</body></html>`);
    files.push(url);
  };

  const lead = text('Квартиры и дома на побережье Черногории. Изучите фотографии, сравните локации и найдите варианты для просмотра.','Apartments and houses on the Montenegrin coast. Browse photographs, compare locations and shortlist places to visit.','Stanovi i kuće na crnogorskom primorju. Pogledajte fotografije, uporedite lokacije i izaberite nekretnine za obilazak.');
  const featured = properties[1];
  const search = `<form class="quick-search" action="${route('catalog')}" method="get" aria-label="${text('Подбор недвижимости','Property search','Pretraga nekretnina')}">
    <label>${text('Локация','Location','Lokacija')}<select name="city"><option value="">${text('Всё побережье','All locations','Sve lokacije')}</option>${Object.keys(cities).map(name=>`<option value="${name}">${city(name)}</option>`).join('')}</select></label>
    <label>${text('Тип объекта','Property type','Vrsta nekretnine')}<select name="type"><option value="">${text('Любой','Any','Sve')}</option><option value="apartment">${type({type:'apartment'})}</option><option value="house">${type({type:'house'})}</option></select></label>
    <label>${text('Бюджет до, €','Budget up to, €','Budžet do, €')}<input type="number" name="budget" min="0" inputmode="numeric" placeholder="${text('Любой','Any','Sve')}"></label>
    <button class="button" type="submit">${text('Подобрать объекты','Find properties','Pronađite nekretnine')} <span aria-hidden="true">→</span></button>
  </form>`;
  record('index',local(heroTitle),`
  <section class="start wrap">
    <div class="start-copy">
      <h1>${text('Найдите свой дом <em>в Черногории</em>','Find your home <em>in Montenegro</em>','Pronađite dom <em>u Crnoj Gori</em>')}</h1>
      <p>${text('Сравните квартиры и дома в Баре, Сутоморе и Утехе. Начните с локации и бюджета.','Compare apartments and houses in Bar, Sutomore and Utjeha. Start with a location and budget.','Uporedite stanove i kuće u Baru, Sutomoru i Utjehi. Počnite od lokacije i budžeta.')}</p>
      <div class="start-cities">${Object.keys(cities).map(name=>button(route(areaRoute(name)),city(name),'city-link')).join('')}</div>
    </div>
    <a class="start-feature" href="${route(slug(featured))}">
      ${image(featured,'',true)}
      <div class="start-feature-label"><div><p>${city(featured.city)} · ${type(featured)}</p><h2>${escape(featured.title[lang])}</h2></div><strong>${price(featured)}</strong></div>
    </a>
    ${search}
  </section>
  ${block(text('Объекты у моря','Properties by the sea','Nekretnine pored mora'),cards([properties[2],properties[0],properties[8]]),button(route('catalog'),text('Весь каталог','Full catalogue','Sva ponuda'),'inline-link'))}
  <section class="region-band">${block(text('Три локации на побережье','Three coastal locations','Tri lokacije na primorju'),cityCards())}</section>
  ${block(text('Готовитесь к просмотру?','Preparing for a viewing?','Spremate se za obilazak?'),`<p class="lead">${local(guide[2][1])}</p>`,button(route('guide'),label('guide'),'inline-link'))}`,lead);

  record('catalog',label('catalog'),intro(label('catalog'),lead)+`<section class="wrap section section-tight">
  <form class="filters" id="filters"><label>${text('Локация','Location','Lokacija')}<select name="city"><option value="">${text('Все локации','All locations','Sve lokacije')}</option>${Object.keys(cities).map(name=>`<option value="${name}">${city(name)}</option>`).join('')}</select></label>
  <label>${text('Тип объекта','Property type','Vrsta nekretnine')}<select name="type"><option value="">${text('Любой','Any','Sve')}</option><option value="apartment">${type({type:'apartment'})}</option><option value="house">${type({type:'house'})}</option></select></label>
  <label>${text('Бюджет до, €','Budget up to, €','Budžet do, €')}<input name="budget" type="number" min="0" inputmode="numeric" placeholder="€"></label>
  <label>${text('Сортировка','Sort by','Sortiranje')}<select name="sort"><option value="">${text('По умолчанию','Default','Podrazumijevano')}</option><option value="asc">${text('Сначала дешевле','Lowest price','Najniža cijena')}</option><option value="desc">${text('Сначала дороже','Highest price','Najviša cijena')}</option><option value="area">${text('По площади','Largest area','Najveća površina')}</option></select></label>
  <button class="button secondary" type="reset">${text('Сбросить','Reset','Poništite')}</button></form>
  <p class="result">${text('Найдено','Results','Rezultati')} · <output id="result-count" aria-live="polite">${properties.length}</output></p>
  ${cards(properties)}<p id="no-results" hidden>${text('По этим условиям ничего нет. Попробуйте изменить фильтры.','No listings match. Try adjusting the filters.','Nema rezultata. Promijenite filtere.')}</p><p class="note">${archive}</p></section>`);

  record('locations',label('locations'),intro(label('locations'),text('Сравните предложения в Баре, Сутоморе и Утехе.','Compare listings in Bar, Sutomore and Utjeha.','Uporedite ponudu u Baru, Sutomoru i Utjehi.'))+block(text('Выберите город','Choose a location','Izaberite mjesto'),cityCards()));
  for (const name of Object.keys(cities)) {
    const map = 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(name + ', Montenegro');
    record(areaRoute(name),city(name),intro(city(name),local(cities[name].text),breadcrumb('locations',label('locations')))+block(text('Объекты в этой локации','Properties in this location','Nekretnine na ovoj lokaciji'),cards(properties.filter(item=>item.city===name)),button(map,text('Открыть карту','Open map','Otvorite mapu'),'inline-link')));
  }

  record('gallery',label('gallery'),intro(label('gallery'),text('Оригинальные фотографии из объявлений Best Deal Real Estate. Выберите альбом объекта.','Original photos from Best Deal Real Estate’s listings. Choose a property album.','Originalne fotografije iz oglasa Best Deal Real Estate. Izaberite album.'))+Object.keys(cities).map(name=>block(city(name),`<div class="location-grid">${properties.filter(item=>item.city===name).map(item=>`<a class="location-tile" href="${route(album(item))}">${image(item)}<div><h3>${escape(item.title[lang])}</h3><span>${item.photos.length} ${text('фото','photos','fotografija')} ↗</span></div></a>`).join('')}</div>`)).join(''));

  for (const item of properties) {
    const title = escape(item.title[lang]);
    const bedroom = item.beds === null ? (item.rooms || '—') + ' ' + text('комнаты','rooms','sobe') : item.beds === 0 ? text('Студия','Studio','Garsonjera') : item.beds + ' ' + text('спален','bedrooms','spavaćih soba');
    const description = escape(item.description[lang]);
    record(slug(item),item.title[lang],intro(title,city(item.city)+' · '+type(item),breadcrumb('catalog',label('catalog')))+`<section class="wrap detail"><div>${gallery(item,3)}${button(route(album(item)),photosLabel+' · '+item.photos.length,'inline-link')}</div>
    <aside><div class="detail-price"><strong>${price(item)}</strong>${favorite(item)}</div><div class="metrics">${metrics(item)}<span>${bedroom}</span></div><p>${description}</p><div class="actions">${button(source(item),text('Исходное объявление','Original listing','Originalni oglas'))}${button(route('contact')+'?property='+encodeURIComponent(item.id),text('Подготовить запрос','Prepare an enquiry','Pripremite upit'),'button secondary')}</div><p class="note">${archive}</p></aside></section>`+
    block(text('Другие варианты','More properties','Još nekretnina'),cards(properties.filter(other=>other.id!==item.id).sort((a,b)=>Number(b.city===item.city)-Number(a.city===item.city)).slice(0,3))),item.description[lang]);
    record(album(item),text('Галерея объекта','Property gallery','Galerija nekretnine')+' · '+item.title[lang],intro(title,city(item.city)+' · '+item.photos.length+' '+text('фото','photos','fotografija'),breadcrumb(slug(item),openLabel))+`<section class="wrap section section-tight">${gallery(item)}${button(source(item),text('Исходное объявление','Original listing','Originalni oglas'),'inline-link')}</section>`);
  }

  record('saved',label('saved'),intro(label('saved'),text('Подборка сохраняется в этом браузере.','Your shortlist is stored in this browser.','Lista je sačuvana u ovom pregledniku.'))+`<section class="wrap section section-tight" id="saved-list"><p id="saved-empty">${text('Вы пока ничего не сохранили.','You haven’t saved anything yet.','Još nemate sačuvanih nekretnina.')} ${button(route('catalog'),label('catalog'),'inline-link')}</p>${cards(properties)}</section>`);
  record('guide',label('guide'),intro(label('guide'),text('От первого списка вариантов до просмотра.','From the first shortlist to your viewing.','Od prvog izbora do obilaska.'))+block(text('Как подойти к выбору','How to approach your search','Kako započeti potragu'),`<div class="guide-grid">${guide.map(([heading,body])=>`<article><h3>${local(heading)}</h3><p>${local(body)}</p></article>`).join('')}</div>`,button(route('catalog'),label('catalog'),'inline-link')));
  record('about',label('about'),intro('Best Deal Real Estate',lead)+`<section class="wrap about section section-tight"><img src="${prefix}assets/adriatic.webp" alt="${text('Иллюстрация побережья Черногории','Illustration of the Montenegrin coast','Ilustracija crnogorskog primorja')}"><div><h2>${text('Что есть в каталоге','What’s in the catalogue','Šta je u ponudi')}</h2><p>${text('Карточки собраны из публикаций агентства. В каждой — фотографии, характеристики и ссылка на исходное объявление.','Each property page brings together photos, specifications and a link to the original agency post.','Svaka stranica sadrži fotografije, podatke i link do originalnog oglasa agencije.')}</p>${button(channel,text('Канал агентства','Agency channel','Kanal agencije'))}</div></section>`);
  record('contact',label('contact'),intro(label('contact'),text('Посмотрите публикацию в Telegram или составьте сообщение с пожеланиями к объекту.','Open the Telegram listing or prepare an enquiry with your property preferences.','Otvorite oglas na Telegramu ili sastavite upit sa svojim željama.'))+`<section class="wrap section section-tight contact"><div><h2>Telegram</h2><p>${text('Объявления и обновления Best Deal Real Estate.','Listings and updates from Best Deal Real Estate.','Oglasi i novosti Best Deal Real Estate.')}</p>${button(channel,text('Открыть канал','Open channel','Otvorite kanal'))}<p id="listing-context" hidden><a class="inline-link" id="listing-source">${text('Открыть объявление объекта','Open the original listing','Otvorite originalni oglas')}</a></p></div>
  <form id="enquiry" class="enquiry" data-posts="${escape(JSON.stringify(Object.fromEntries(properties.map(item=>[item.id,item.post]))))}"><h2>${text('Подготовить сообщение','Prepare a message','Pripremite poruku')}</h2><label>${text('Имя','Name','Ime')}<input name="name" autocomplete="given-name" required maxlength="80"></label><label>${text('Что вы ищете?','What are you looking for?','Šta tražite?')}<textarea name="details" required rows="5" maxlength="1200"></textarea></label><p class="note">${text('Сообщение останется здесь. Скопируйте его, чтобы отправить самостоятельно.','The message stays here. Copy it to send it yourself.','Poruka ostaje ovdje. Kopirajte je i pošaljite sami.')}</p><button class="button" type="submit">${text('Составить сообщение','Prepare message','Sastavite poruku')}</button><div id="enquiry-output" hidden><label>${text('Готовый текст','Message text','Tekst poruke')}<textarea id="enquiry-text" rows="5" readonly></textarea></label><button class="button secondary" id="copy-enquiry" type="button">${text('Скопировать','Copy','Kopirajte')}</button><span id="copy-status" aria-live="polite"></span></div></form></section>`);
}
writeFileSync(new URL('./sitemap.xml',import.meta.url),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${files.map(url=>`<url><loc>${url}</loc></url>`).join('')}</urlset>`);
console.log(`Generated ${files.length} localized pages (${files.length/locales.length} routes).`);
