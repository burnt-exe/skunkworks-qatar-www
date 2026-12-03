'use strict';

const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
const narrow = window.matchMedia('(max-width: 46rem)');

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = narrow.matches && !open;
}

function syncMenu() {
  const active = document.activeElement;
  menu.hidden = !narrow.matches;
  showMenu(false);
  if (narrow.matches && nav.contains(active)) menu.focus();
  if (!narrow.matches && active === menu) nav.querySelector('a').focus();
}

menu.addEventListener('click', () => showMenu(nav.hidden));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && narrow.matches && !nav.hidden) {
    showMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) showMenu(false);
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) showMenu(false);
});
nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !narrow.matches) return;
  showMenu(false);
  const destination = link.hash && document.getElementById(link.hash.slice(1));
  if (destination) destination.focus();
  else menu.focus();
});
header.classList.add('menu-ready');
if (typeof narrow.addEventListener === 'function') {
  narrow.addEventListener('change', syncMenu);
} else {
  narrow.addListener(syncMenu);
}
syncMenu();

const products = [...document.querySelectorAll('.product')];
const filters = document.querySelector('.filter-group');
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected) return;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  let count = 0;
  for (const product of products) {
    product.hidden = selected.dataset.filter !== 'all' && product.dataset.category !== selected.dataset.filter;
    if (!product.hidden) count++;
  }
  document.getElementById('product-count').textContent = count === 1 ? '1 product' : count + ' products';
});
document.querySelector('.catalogue-tools').hidden = false;

const amount = new Intl.NumberFormat('en-QA', { maximumFractionDigits: 0 });
const formatPrice = (value) => 'QAR ' + amount.format(value);

for (const product of products) {
  const form = product.querySelector('form');
  const name = product.querySelector('h3').textContent;
  const price = Number(product.querySelector('data').value);
  const fields = form.querySelector('.order-fields');
  const input = fields.querySelector('input');
  const error = fields.querySelector('.sk-error');
  const total = fields.querySelector('output');

  function update(showError) {
    const quantity = Number(input.value);
    const linePrice = price * quantity;
    let problem = '';
    if (!/^[0-9]+$/.test(input.value) || quantity < 1) {
      problem = 'Enter a whole quantity of 1 or more.';
    } else if (!Number.isSafeInteger(quantity) || !Number.isSafeInteger(linePrice)) {
      problem = 'Contact the Doha team for a quote for this quantity.';
    }
    total.value = problem ? '—' : formatPrice(linePrice);
    const message = showError ? problem : '';
    if (error.textContent !== message) error.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !problem;
  }

  input.addEventListener('input', () => update(input.hasAttribute('aria-invalid')));
  form.addEventListener('submit', (event) => {
    if (!update(true)) {
      event.preventDefault();
      input.focus();
      return;
    }
    form.elements.namedItem('text').value = [
      'Hello Skunkworks Qatar, I would like to order:',
      'Product: ' + name,
      'Quantity: ' + Number(input.value),
      'Unit price: ' + formatPrice(price),
      'Total: ' + total.value
    ].join('\n');
  });
  form.noValidate = true;
  window.addEventListener('pageshow', () => update(false));
  update(false);
  fields.hidden = false;
}

document.getElementById('order-guidance').textContent =
  'Choose a licence and quantity. Review the total, then send your order in WhatsApp.';
