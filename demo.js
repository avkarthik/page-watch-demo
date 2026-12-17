(function () {
  'use strict';

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* private mode: controls just don't persist */ }
  }

  function wireReset(key) {
    const btn = document.querySelector('[data-reset]');
    if (btn) btn.addEventListener('click', () => {
      try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
      location.reload();
    });
  }

  function disableAction(msg) {
    const btn = document.querySelector('[data-action]');
    if (btn) btn.disabled = true;
    const box = document.querySelector('.demo-controls .row');
    if (box && msg) box.appendChild(el('span', 'demo-note', msg));
  }

  function linkItem(href, title, meta) {
    const li = el('li');
    const a = el('a', null, title);
    a.href = href;
    li.appendChild(a);
    if (meta) {
      li.appendChild(document.createTextNode(' '));
      li.appendChild(el('span', 'meta', meta));
    }
    return li;
  }

  const JOB_POOL = [
    { t: 'Overnight stock clerk (Toronto)', c: 'DemoMart Foods', city: 'Toronto', id: 'stock-clerk' },
    { t: 'Dog walker, mornings', c: 'Wag & Wander', city: 'Ottawa', id: 'dog-walker' },
    { t: 'Bike mechanic', c: 'Spoke & Hub', city: 'Toronto', id: 'bike-mechanic' },
    { t: 'Library shelver', c: 'Quarry Branch Library', city: 'Sudbury', id: 'library-shelver' },
    { t: 'Bakery assistant', c: 'Crumb & Rye', city: 'Montreal', id: 'bakery-assistant' },
    { t: 'House painter', c: 'True North Painters', city: 'Toronto', id: 'house-painter' },
    { t: 'Receptionist, dental office', c: 'King Street Dental', city: 'Toronto', id: 'receptionist' },
    { t: 'Lifeguard', c: 'Grand Pool', city: 'Regina', id: 'lifeguard' },
    { t: 'Data entry clerk', c: 'Paperless Office Co.', city: 'Toronto', id: 'data-entry' },
    { t: 'Florist assistant', c: 'Petal & Stem', city: 'Victoria', id: 'florist' },
  ];

  const DEAL_POOL = [
    { t: 'Air fryer, $59.99 at DemoMart', id: 'air-fryer' },
    { t: 'TV wall mount, $24.99 at Northwind Gadgets', id: 'tv-mount' },
    { t: 'Headphones, $34.99 at DemoMart', id: 'headphones' },
    { t: '4-person tent, $99.99 at Camp North', id: 'tent' },
    { t: 'Espresso machine, $149.99 at Crumb & Brew', id: 'espresso' },
    { t: 'Robot vacuum, $199.99 at DemoMart', id: 'vacuum' },
    { t: 'E-bike, $899.99 at Spoke & Hub', id: 'ebike' },
    { t: 'Mechanical keyboard, $69.99 at Northwind Gadgets', id: 'keyboard' },
  ];

  const PRICE_STEPS = [349.99, 329.99, 299.99, 279.99];

  function initJobs() {
    const key = 'pw-demo-jobs';
    const list = document.getElementById('jobList');
    let count = Math.min(load(key, 0) | 0, JOB_POOL.length);
    for (let i = 0; i < count; i++) {
      const j = JOB_POOL[i];
      list.insertBefore(
        linkItem('https://example.com/jobs/' + j.id, j.t, j.c + ' · ' + j.city),
        list.firstChild
      );
    }
    if (count >= JOB_POOL.length) disableAction('All demo jobs posted — Reset to start over.');
    const btn = document.querySelector('[data-action]');
    if (btn) btn.addEventListener('click', () => {
      if (count >= JOB_POOL.length) return;
      const j = JOB_POOL[count];
      count += 1;
      save(key, count);
      list.insertBefore(
        linkItem('https://example.com/jobs/' + j.id, j.t, j.c + ' · ' + j.city),
        list.firstChild
      );
      if (count >= JOB_POOL.length) disableAction('All demo jobs posted — Reset to start over.');
    });
    wireReset(key);
  }

  function initDeals() {
    const key = 'pw-demo-deals';
    const list = document.getElementById('dealList');
    let count = Math.min(load(key, 0) | 0, DEAL_POOL.length);
    for (let i = 0; i < count; i++) {
      const d = DEAL_POOL[i];
      list.insertBefore(linkItem('https://example.com/deals/' + d.id, d.t), list.firstChild);
    }
    if (count >= DEAL_POOL.length) disableAction('All demo deals posted — Reset to start over.');
    const btn = document.querySelector('[data-action]');
    if (btn) btn.addEventListener('click', () => {
      if (count >= DEAL_POOL.length) return;
      const d = DEAL_POOL[count];
      count += 1;
      save(key, count);
      list.insertBefore(linkItem('https://example.com/deals/' + d.id, d.t), list.firstChild);
      if (count >= DEAL_POOL.length) disableAction('All demo deals posted — Reset to start over.');
    });
    wireReset(key);
  }

  function initTickets() {
    const key = 'pw-demo-tickets';
    const status = document.getElementById('eventStatus');
    const extra = document.getElementById('eventExtra');
    function apply(released) {
      status.textContent = released ? 'Tickets available: 24 left' : 'Sold out';
      status.classList.toggle('open', released);
      extra.replaceChildren();
      if (released) {
        const a = el('a', null, 'Buy tickets: The Static Pigeons with Paper Moons, North Quay Concert Hall, Saturday, June 20, 2026');
        a.href = 'https://example.com/buy/harbour-lights';
        extra.appendChild(a);
      }
    }
    const released = load(key, false) === true;
    apply(released);
    if (released) disableAction('Tickets released — Reset to sell out again.');
    const btn = document.querySelector('[data-action]');
    if (btn) btn.addEventListener('click', () => {
      save(key, true);
      apply(true);
      disableAction('Tickets released — Reset to sell out again.');
    });
    wireReset(key);
  }

  function initResults() {
    const key = 'pw-demo-results';
    const notice = document.getElementById('resultNotice');
    const list = document.getElementById('resultLinks');
    function apply(published) {
      list.replaceChildren();
      if (!published) {
        notice.textContent = 'Results for the June 2026 session will be published here.';
        return;
      }
      notice.textContent = 'Results are published.';
      list.appendChild(linkItem('https://example.com/results/june-2026', 'June 2026 session results are published'));
    }
    const published = load(key, false) === true;
    apply(published);
    if (published) disableAction('Results published — Reset to unpublish.');
    const btn = document.querySelector('[data-action]');
    if (btn) btn.addEventListener('click', () => {
      save(key, true);
      apply(true);
      disableAction('Results published — Reset to unpublish.');
    });
    wireReset(key);
  }

  function initPrices() {
    const key = 'pw-demo-prices';
    const price = document.getElementById('buyPrice');
    let step = Math.min(load(key, 0) | 0, PRICE_STEPS.length - 1);
    function apply() {
      price.textContent = '$' + PRICE_STEPS[step].toFixed(2);
    }
    apply();
    if (step >= PRICE_STEPS.length - 1) disableAction('Lowest demo price reached — Reset to start over.');
    const btn = document.querySelector('[data-action]');
    if (btn) btn.addEventListener('click', () => {
      if (step >= PRICE_STEPS.length - 1) return;
      step += 1;
      save(key, step);
      apply();
      if (step >= PRICE_STEPS.length - 1) disableAction('Lowest demo price reached — Reset to start over.');
    });
    wireReset(key);
  }

  function initAppts() {
    const key = 'pw-demo-appts';
    const cell = document.getElementById('slot-thu-1030');
    function apply(open) {
      cell.replaceChildren();
      if (!open) {
        cell.appendChild(el('span', 'slot-full', 'Full'));
        return;
      }
      cell.appendChild(el('span', 'slot-open', 'Available '));
      const a = el('a', null, 'Book Thu 10:30 at Riverside Demo Clinic');
      a.href = 'https://example.com/book/thu-1030';
      cell.appendChild(a);
    }
    const open = load(key, false) === true;
    apply(open);
    if (open) disableAction('A slot is open — Reset to fill it again.');
    const btn = document.querySelector('[data-action]');
    if (btn) btn.addEventListener('click', () => {
      save(key, true);
      apply(true);
      disableAction('A slot is open — Reset to fill it again.');
    });
    wireReset(key);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.getAttribute('data-page');
    if (page === 'jobs') initJobs();
    else if (page === 'deals') initDeals();
    else if (page === 'tickets') initTickets();
    else if (page === 'results') initResults();
    else if (page === 'prices') initPrices();
    else if (page === 'appts') initAppts();
  });
})();
