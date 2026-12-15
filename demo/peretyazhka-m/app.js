/* Перетяжка М: каталог, наряд, форма, нижняя панель, карта. Без зависимостей. */
(() => {
  'use strict';

  /* Единственный источник цен для заказа. price: null = цену назовут после осмотра */
  const CATALOG = {
    'divan': { name: 'Диван прямой', price: 5500 },
    'divan-uglovoj': { name: 'Угловой диван', price: 8500 },
    'divan-kozhanyj': { name: 'Кожаный диван', price: 12500 },
    'kreslo': { name: 'Кресло', price: 3200 },
    'stul': { name: 'Стул', price: null },
    'puf': { name: 'Пуф', price: 3200 },
    'banketka': { name: 'Банкетка', price: 2000 },
    'kuhonnyj-ugolok': { name: 'Кухонный уголок', price: null },
    'krovat': { name: 'Кровать', price: null },
    'remont': { name: 'Ремонт без полной перетяжки', price: 3700 },
    'derevo': { name: 'Реставрация деревянной мебели', price: 4500 },
    'drugoe': { name: 'Другая мягкая мебель', price: 5200 }
  };

  const KEY = 'peretyazhka-m:order:v1';
  const MAX_QTY = 50;
  const PHONE = '+79153417777';
  const BASE = new URL('.', document.currentScript.src);
  const NB = ' ';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, NB) + NB + '₽';
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    return a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };

  /* ---------- состояние и сохранение ---------- */

  const empty = () => ({ items: {}, fabric: null });

  const clean = (raw) => {
    const s = empty();
    if (!raw || typeof raw !== 'object' || raw.v !== 1) return s;
    if (raw.items && typeof raw.items === 'object') {
      for (const id of Object.keys(raw.items)) {
        const q = Math.floor(Number(raw.items[id]));
        if (has(CATALOG, id) && q >= 1) s.items[id] = Math.min(q, MAX_QTY);
      }
    }
    s.fabric = cleanFabric(raw.fabric);
    return s;
  };

  const cleanFabric = (f) =>
    f && typeof f.id === 'string' && /^[a-z-]{1,40}$/.test(f.id) && f.id !== 'original' && typeof f.name === 'string' && f.name.trim()
      ? { id: f.id, name: f.name.trim().slice(0, 60) }
      : null;

  const load = () => {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; }
  };
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, items: state.items, fabric: state.fabric })); } catch (e) { /* заказ живёт до закрытия страницы */ }
  };

  let state = load() || empty();
  let undo = null; // { state, text }

  const copy = () => ({ items: { ...state.items }, fabric: state.fabric });

  const totals = () => {
    let sum = 0, count = 0;
    const later = [];
    for (const id of Object.keys(state.items)) {
      const q = state.items[id];
      count += q;
      if (CATALOG[id].price === null) later.push(lower(CATALOG[id].name));
      else sum += q * CATALOG[id].price;
    }
    return { sum, count, later };
  };

  const sumText = (t) => t.sum ? 'от ' + money(t.sum) : 'после осмотра';

  /* ---------- элементы ---------- */

  const live = $('[data-live]');
  const order = $('.order');
  const dock = $('.dock');
  const lead = $('#zayavka');
  const say = (text) => { if (live) live.textContent = text; };

  const setQty = (id, q, from) => {
    const was = state.items[id] || 0;
    if (q > MAX_QTY) { say('Больше 50? Напишите в комментарии или позвоните.'); return; }
    if (q <= 0) {
      undo = { state: copy(), text: `${CATALOG[id].name}: убрали из заказа.` };
      delete state.items[id];
    } else {
      undo = null;
      state.items[id] = q;
    }
    commit();
    const t = totals();
    const what = CATALOG[id].name;
    if (q <= 0) say(`${what}: убрали из заказа.`);
    else say(`${what}: ${was ? q + NB + 'шт.' : 'добавили в заказ.'} Всего ${sumText(t)}.`);
    if (from) moveFocus(id, was, q, from);
  };

  /* Нажатая кнопка могла исчезнуть: фокус не должен улетать в начало страницы */
  const moveFocus = (id, was, q, from) => {
    const row = from.closest('.good');
    if (row && !was && q > 0) $('[data-inc]', row).focus({ preventScroll: true });
    else if (row && q <= 0) $('[data-add]', row).focus({ preventScroll: true });
    else if (!row && q <= 0) { const b = $('[data-undo-btn]'); if (b) b.focus({ preventScroll: true }); }
  };

  const commit = () => { save(); render(); };

  /* ---------- отрисовка ---------- */

  const stepper = (box, id, q) => {
    $('output', box).textContent = q;
    const inc = $('[data-inc]', box);
    if (q >= MAX_QTY) inc.setAttribute('aria-disabled', 'true'); else inc.removeAttribute('aria-disabled');
  };

  const renderGoods = () => {
    for (const card of $$('.good[data-id]')) {
      const id = card.dataset.id, q = state.items[id] || 0;
      card.classList.toggle('is-in', q > 0);
      $('[data-add]', card).hidden = q > 0;
      const box = $('.stepper', card);
      box.hidden = q === 0;
      $('[data-max-qty]', card).hidden = q < MAX_QTY;
      if (q) stepper(box, id, q);
    }
  };

  const chip = (img) => {
    const src = new URL(`img/chip-${state.fabric.id}.webp`, BASE).href;
    if (img.src !== src) { img.hidden = false; img.src = src; }
  };

  const renderOrder = () => {
    if (!order) return;
    const ids = Object.keys(state.items);
    const t = totals();
    $('[data-order-empty]', order).hidden = ids.length > 0;
    $('[data-order-full]', order).hidden = ids.length === 0;
    order.classList.toggle('is-filled', ids.length > 0);

    /* строки обновляем на месте, чтобы не терять фокус */
    const list = $('.order__list', order);
    const tpl = $('template[data-order-item]', order);
    for (const li of $$('.order__item', list)) if (!has(state.items, li.dataset.id)) li.remove();
    for (const id of ids) {
      let li = $(`.order__item[data-id="${id}"]`, list);
      const c = CATALOG[id], q = state.items[id];
      if (!li) {
        li = tpl.content.firstElementChild.cloneNode(true);
        li.dataset.id = id;
        $('.order__name', li).textContent = c.name;
        $('[data-dec]', li).setAttribute('aria-label', 'Убавить: ' + lower(c.name));
        $('[data-inc]', li).setAttribute('aria-label', 'Прибавить: ' + lower(c.name));
        list.append(li);
      }
      $('.order__price', li).textContent = c.price === null ? 'после осмотра' : 'от ' + money(c.price * q);
      $('[data-max-qty]', li).hidden = q < MAX_QTY;
      stepper($('.stepper', li), id, q);
    }

    $('[data-sum-label]', order).textContent = t.sum ? 'Примерно' : 'Цена';
    $('[data-sum]', order).textContent = t.sum ? sumText(t) : 'назовём после осмотра';
    const rest = $('[data-sum-rest]', order);
    rest.hidden = !(t.sum && t.later.length);
    rest.textContent = rest.hidden ? '' : `Остальное посчитаем после осмотра: ${t.later.join(', ')}.`;

    const fab = $('[data-fabric-label]', order);
    fab.hidden = !state.fabric;
    if (state.fabric) {
      $('[data-fabric-text]', fab).textContent = state.fabric.name;
      chip($('img', fab));
    }

    const u = $('[data-undo]', order);
    u.hidden = !undo;
    $('[data-undo-text]', u).textContent = undo ? undo.text : '';
  };

  const renderDock = () => {
    if (!dock) return;
    const t = totals();
    dock.classList.toggle('is-filled', t.count > 0);
    const sub = $('[data-dock-sum]', dock);
    sub.hidden = !t.count;
    sub.textContent = t.count
      ? `${t.count}${NB}${plural(t.count, 'вещь', 'вещи', 'вещей')}, ${t.sum ? sumText(t) : 'цена после осмотра'}${t.sum && t.later.length ? ' + осмотр' : ''}`
      : '';
  };

  /* Выбранное в каталоге стоит в форме вместо пилюль */
  const renderLead = () => {
    if (!lead) return;
    const t = totals(), ids = Object.keys(state.items);
    const kinds = $('[data-lead-kinds]', lead), box = $('[data-lead-order]', lead);
    kinds.hidden = kinds.disabled = ids.length > 0;
    box.hidden = !ids.length;
    $('[data-lead-list]', lead).replaceChildren(...ids.map((id) => {
      const li = document.createElement('li');
      li.textContent = `${CATALOG[id].name}, ${state.items[id]}${NB}шт.`;
      return li;
    }));
    $('[data-lead-sum]', lead).textContent = t.sum ? 'Примерно ' + sumText(t) : 'Цену назовём после осмотра';
    const rest = $('[data-lead-rest]', lead);
    rest.hidden = !(t.sum && t.later.length);
    rest.textContent = rest.hidden ? '' : `Остальное посчитаем после осмотра: ${t.later.join(', ')}.`;
    $('[data-lead-fabric]', lead).hidden = !state.fabric;
    if (state.fabric) chip($('.lead__chip', lead));
    $('[data-lead-fabric-text]', lead).textContent = state.fabric ? state.fabric.name : '';
  };

  const render = () => { renderGoods(); renderOrder(); renderDock(); renderLead(); };

  /* ---------- «Показать ещё»: на виду 8 плиток, остальные по кнопке ---------- */

  const more = $('[data-goods-more]');
  if (more) {
    const rest = $$('.goods .good').slice(8);
    const fold = (on) => { for (const li of rest) li.hidden = on; more.hidden = !on; };
    /* выбранное раньше не прячем */
    fold(!rest.some((li) => has(state.items, li.dataset.id)));
    more.addEventListener('click', () => {
      fold(false);
      $('[data-add]', rest[0]).focus({ preventScroll: true });
    });
  }

  /* ---------- события заказа ---------- */

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const holder = b.closest('[data-id]');
    if (holder && has(CATALOG, holder.dataset.id)) {
      const id = holder.dataset.id, q = state.items[id] || 0;
      if (b.hasAttribute('data-add')) setQty(id, 1, b);
      else if (b.hasAttribute('data-inc')) setQty(id, q + 1, b);
      else if (b.hasAttribute('data-dec') && q) setQty(id, q - 1, b);
      return;
    }
    if (b.hasAttribute('data-fabric-remove')) {
      undo = { state: copy(), text: 'Ткань убрали из заказа.' };
      state.fabric = null;
      commit();
      say('Ткань убрали из заказа.');
      $('[data-undo-btn]').focus({ preventScroll: true });
    } else if (b.hasAttribute('data-clear')) {
      undo = { state: copy(), text: 'Заказ очищен.' };
      state = empty();
      commit();
      say('Заказ очищен.');
      $('[data-undo-btn]').focus({ preventScroll: true });
    } else if (b.hasAttribute('data-undo-btn') && undo) {
      state = undo.state;
      undo = null;
      commit();
      say('Вернули как было.');
      order.focus({ preventScroll: true });
    }
  });

  /* В заказ попадает только ткань, которую выбрал человек */
  document.addEventListener('fabric:change', (e) => {
    const d = e.detail || {};
    if (d.user !== true) return;
    state.fabric = cleanFabric(d);
    undo = null;
    commit();
  });

  for (const i of $$('[data-fabric-label] img, .lead__chip')) i.addEventListener('error', () => { i.hidden = true; });

  const reread = () => { const s = load(); if (s) { state = s; undo = null; render(); } };
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) reread(); });
  addEventListener('pageshow', (e) => { if (e.persisted) reread(); });

  /* ---------- форма ---------- */

  /* Возвращает +7XXXXXXXXXX или null */
  const normPhone = (raw) => {
    let d = raw.replace(/\D/g, '');
    if (raw.trim().startsWith('+') && d[0] !== '7') return null;
    if (d.length === 11 && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
    if (d.length !== 10 || !/^[3-9]/.test(d) || /^(\d)\1{9}$/.test(d)) return null;
    return '+7' + d;
  };
  const prettyPhone = (p) => p.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 $1 $2-$3-$4');

  const form = $('form[data-order-form]');
  const dialog = $('#tak-pridet');

  if (form && dialog && lead) {
    const phone = form.elements.phone, err = $('[data-phone-error]', form);
    const note = form.elements.comment, counter = $('[data-counter]', form);
    let tried = false;

    const check = () => {
      const ok = normPhone(phone.value);
      const text = ok ? '' : phone.value.trim()
        ? 'Проверьте номер: нужно 10 цифр после +7. Например, 915 123-45-67'
        : 'Напишите телефон, чтобы мастер мог связаться';
      if (err.textContent !== text) err.textContent = text;
      err.hidden = !text;
      phone.setAttribute('aria-invalid', text ? 'true' : 'false');
      return ok;
    };

    phone.addEventListener('input', () => { if (tried) check(); });
    phone.addEventListener('blur', () => { const p = normPhone(phone.value); if (p) phone.value = prettyPhone(p); });
    const count = () => {
      counter.hidden = note.value.length < 400;
      counter.textContent = `${note.value.length} из 500`;
    };
    note.addEventListener('input', count);
    count();

    /* Ближайшие 7 дней, начиная с завтра. Выбор дня и времени не сохраняем */
    const day = form.elements.day, part = form.elements.part;
    const iso = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    const dayFmt = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });
    const fillDays = () => {
      const now = new Date();
      const days = [1, 2, 3, 4, 5, 6, 7].map((n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, 12));
      if (day.options.length === 8 && day.options[1].value === iso(days[0])) return;
      const was = day.value;
      day.replaceChildren(day.options[0], ...days.map((d) => new Option(dayFmt.format(d), iso(d))));
      day.value = days.some((d) => iso(d) === was) ? was : '';
    };
    fillDays();
    /* Вкладка могла пролежать до завтра */
    document.addEventListener('visibilitychange', () => { if (!document.hidden) fillDays(); });
    const visit = () => {
      const d = day.value && day.selectedOptions[0].text, p = part.value;
      if (d && p) return `Выезд: ${d}, ${p}`;
      if (d) return `Выезд: ${d}, время любое`;
      return p ? `Выезд: ${p}, день любой` : '';
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      tried = true;
      const p = check();
      if (!p) { phone.focus(); return; }
      fillDays();
      if (dialog.open) return;

      const t = totals();
      const name = form.elements.name.value.trim();
      const comment = note.value.trim();
      const lines = Object.keys(state.items).map((id) => `${CATALOG[id].name}, ${state.items[id]}${NB}шт.`);
      const kinds = [...form.querySelectorAll('[name=kind]:checked')].map((k) => lower(k.value));
      if (!lines.length) lines.push(kinds.length ? 'Что перетянуть: ' + kinds.join(', ') : 'Мебель не указана');
      else lines.push(t.sum
        ? `Примерно ${sumText(t)}${t.later.length ? ', после осмотра: ' + t.later.join(', ') : ''}`
        : 'Цена после осмотра');
      if (state.fabric) lines.push('Ткань для примерки: ' + state.fabric.name);
      if (visit()) lines.push(visit() + ' (пожелание)');
      if (name) lines.push(name);
      lines.push(`${prettyPhone(p)}. ${form.elements.way.value}`);
      if (comment) lines.push('Комментарий: ' + comment);

      $('[data-message]', dialog).replaceChildren(...lines.map((text) => {
        const el = document.createElement('p');
        el.textContent = text;
        return el;
      }));
      if (lead.open) lead.close();
      dialog.showModal();
    });

    /* ---------- открытие формы: без JS ссылка ведёт к контактам ---------- */

    let opener = null;
    const vv = window.visualViewport;
    /* Видимая часть экрана без экранной клавиатуры: --lead-h высота, --lead-b отступ снизу */
    const fit = () => {
      lead.style.setProperty('--lead-h', Math.round(vv.height) + 'px');
      lead.style.setProperty('--lead-b', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px');
    };
    for (const a of $$('[data-lead]')) {
      a.setAttribute('aria-haspopup', 'dialog');
      a.addEventListener('click', (e) => {
        if (!lead.showModal) return;
        e.preventDefault();
        if (lead.open) return;
        opener = a;
        fillDays();
        if (vv) { fit(); vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
        lead.showModal();
        $('.lead__body', lead).scrollTop = 0;
      });
    }
    /* Safari не ставит фокус на нажатую ссылку, поэтому возвращаем его сами */
    const back = () => {
      if (lead.open || dialog.open || !opener || document.activeElement !== document.body) return;
      opener.focus({ preventScroll: true });
    };
    lead.addEventListener('close', () => {
      if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }
      back();
    });
    dialog.addEventListener('close', back);
    $('[data-lead-edit]', lead).addEventListener('click', (e) => {
      e.preventDefault();
      opener = null;
      lead.close();
      order.scrollIntoView({ block: 'start' });
      order.focus({ preventScroll: true });
    });
  }

  /* ---------- окна: закрытие кнопкой и нажатием мимо ---------- */

  for (const d of $$('dialog')) {
    let down = null; // выделение текста, законченное за краем окна, его не закрывает
    d.addEventListener('pointerdown', (e) => { down = e.target; });
    d.addEventListener('click', (e) => {
      if (e.target === d) {
        if (down !== d) return;
        const r = d.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) d.close();
      } else if (e.target.closest('[data-close]')) d.close();
    });
  }

  /* ---------- «Написать» и MAX ---------- */

  const sheet = $('#napisat');
  for (const a of $$('[data-write]')) {
    a.addEventListener('click', (e) => {
      if (!sheet || !sheet.showModal) return; // ссылка уведёт к контактам
      e.preventDefault();
      sheet.showModal();
    });
  }

  for (const b of $$('[data-max]')) {
    b.addEventListener('click', async () => {
      const out = $('[data-max-note]', b.closest('[data-max-scope]'));
      let ok = false;
      try { await navigator.clipboard.writeText(PHONE); ok = true; } catch (e) { /* покажем номер */ }
      out.hidden = false;
      if (ok) {
        out.textContent = 'Номер скопирован. Откройте MAX и найдите мастера по номеру.';
        return;
      }
      const num = document.createElement('span');
      num.className = 'max-num';
      num.textContent = PHONE;
      out.replaceChildren('Скопируйте номер и найдите мастера в MAX: ', num);
      getSelection().selectAllChildren(num);
    });
  }

  /* ---------- нижняя панель прячется, когда такая же кнопка уже на экране ---------- */

  if (dock && 'IntersectionObserver' in window) {
    const seen = new Set();
    const watch = (el, rootMargin) => el && new IntersectionObserver(([e]) => {
      if (e.isIntersecting) seen.add(el); else seen.delete(el);
      dock.classList.toggle('is-away', seen.size > 0);
      dock.inert = seen.size > 0;
    }, { rootMargin }).observe(el);
    watch(order, '0px 0px -35% 0px');
    watch($('.hero__go, .sub__go'), '0px');
  }

  /* Фокус с клавиатуры не должен оставаться под нижней панелью */
  if (dock) {
    document.addEventListener('focusin', (e) => {
      const el = e.target;
      if (dock.inert || dock.contains(el) || el.closest('dialog') || !el.matches(':focus-visible')) return;
      requestAnimationFrame(() => {
        const top = dock.getBoundingClientRect().top;
        const over = (el.closest('label') || el).getBoundingClientRect().bottom + 12 - top;
        if (dock.offsetHeight && over > 0) scrollBy({ top: over, behavior: 'instant' });
      });
    });
  }

  /* ---------- карта по кнопке ---------- */

  for (const box of $$('[data-map]')) {
    const b = $('[data-map-open]', box);
    b.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = 'https://yandex.ru/map-widget/v1/?ll=37.355059%2C55.861619&mode=search&oid=12078944652&ol=biz&z=16';
      f.title = 'Мастерская на карте';
      f.className = 'map__frame';
      f.allowFullscreen = true;
      f.tabIndex = 0;
      box.classList.add('is-open');
      box.replaceChildren(f);
      f.focus({ preventScroll: true });
    });
  }

  render();
})();
