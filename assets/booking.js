const demoDay = new Date(Date.UTC(2026, 11, 5));
const dateText = document.querySelector('#demo-date');
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day:'numeric', month:'long', year:'numeric', timeZone:'UTC'
});
function renderDay() {
  const label = dateFormat.format(demoDay).replace(/\s*г\.$/, '');
  dateText.dateTime = demoDay.toISOString().slice(0, 10);
  dateText.textContent = label;
  document.querySelector('#day-reply').textContent = 'Да, есть время ' + label.replace(/ [0-9]+$/, '');
}
for (const arrow of document.querySelectorAll('[data-shift]')) {
  arrow.addEventListener('click', () => {
    demoDay.setUTCDate(demoDay.getUTCDate() + Number(arrow.dataset.shift));
    renderDay();
  });
}
renderDay();

const slots = document.querySelectorAll('[data-time]');
const buttons = document.querySelectorAll('.times button');
function moveBooking(time) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.textContent === time));
  for (const cell of slots) {
    const selected = cell.dataset.time === time;
    cell.classList.toggle('selected', selected);
    cell.replaceChildren();
    if (selected) {
      const name = document.createElement('span');
      name.textContent = 'Вы';
      cell.append('Стрижка', name);
    }
  }
  document.querySelector('output span').textContent = 'Записала вас на ' + time;
}
for (const button of buttons) button.addEventListener('click', () => moveBooking(button.textContent));
moveBooking('12:00');

// Исключаем иллюстрации и при копировании всей страницы.
const illustrations = document.querySelectorAll('[data-art]');
for (const art of illustrations) art.addEventListener('dragstart', event => event.preventDefault());

document.addEventListener('copy', event => {
  const selection = window.getSelection();
  if (!selection?.rangeCount || selection.isCollapsed) return;
  const range = selection.getRangeAt(0);
  if (![...illustrations].some(node => range.intersectsNode(node))) return;

  event.preventDefault();
  const fragment = range.cloneContents();
  if (selectionInsideArt(range.commonAncestorContainer)) return;
  fragment.querySelectorAll('[data-art],script,style,svg').forEach(node => node.remove());
  event.clipboardData?.setData('text/plain', fragment.textContent.trim());
});

function selectionInsideArt(container) {
  return [...illustrations].some(node => node.contains(container));
}

function togglePanel(button, panel, open) {
  panel.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
}
const serviceToggle = document.querySelector('#services-toggle');
const services = document.querySelector('#service-options');
serviceToggle.addEventListener('click', () => togglePanel(serviceToggle, services, services.hidden));
for (const option of services.querySelectorAll('button')) {
  option.addEventListener('click', () => {
    const price = Number(option.dataset.price).toLocaleString('ru-RU');
    document.querySelector('#picked').textContent = option.textContent;
    document.querySelector('#service-total').textContent = option.textContent + ' · ' + price + ' ₸';
    togglePanel(serviceToggle, services, false);
    serviceToggle.focus({preventScroll:true});
  });
}
const phoneTimes = document.querySelectorAll('.options button');
for (const time of phoneTimes) time.addEventListener('click', () => {
  for (const item of phoneTimes) item.setAttribute('aria-pressed', String(item === time));
  document.querySelector('#arrival').textContent = time.textContent;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!services.hidden) {
    togglePanel(serviceToggle, services, false);
    serviceToggle.focus();
  }
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (entry.boundingClientRect.top > 0) entry.target.classList.add('enter');
    }
  });
  for (const section of document.querySelectorAll('main > section')) {
    if (section.getBoundingClientRect().top >= innerHeight) reveal.observe(section);
  }
}
