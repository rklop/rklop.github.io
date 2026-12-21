const themeButton = document.querySelector('.theme');
const menuButton = document.querySelector('.menu');
const nav = document.querySelector('#nav');
const root = document.documentElement;

function setTheme(night) {
  const label = night ? 'Switch to day' : 'Switch to night';
  root.dataset.theme = night ? 'night' : 'day';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  document.querySelector('meta[name="theme-color"]').content = night ? '#151534' : '#f6f9ff';
  document.dispatchEvent(new Event('campus-theme'));
}

themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'night');
  try { localStorage.setItem('campus-theme', root.dataset.theme); } catch {}
});
setTheme(root.dataset.theme === 'night');
themeButton.hidden = menuButton.hidden = false;

function showMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', open);
}
menuButton.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  showMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menuButton.focus();
  }
});
document.querySelector('.mast').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) showMenu(false);
});
matchMedia('(max-width: 710px)').addEventListener('change', () => showMenu(false));

// The calendar changes the game independently of the day/night switch.
const calendar = document.querySelector('.calendar');
const calendarToggle = document.querySelector('#calendar-toggle');
const panel = document.querySelector('#calendar-panel');
const months = panel.querySelector('.months');
campusCalendar.scenes.forEach((scene, index) => {
  if (!index) return;
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.className = 'visually-hidden';
  radio.name = 'scene';
  radio.value = index;
  radio.setAttribute('aria-label', scene.name);
  const icon = campusIcons[scene.icon || scene.item];
  if (icon) {
    icon.setAttribute('aria-hidden','true');
    label.append(icon);
  }
  label.title = scene.name + ' · ' + scene.title;
  label.prepend(radio);
  label.append(scene.name.slice(0,3));
  months.append(label);
});

function showCalendar(open) {
  panel.hidden = !open;
  calendarToggle.setAttribute('aria-expanded', String(open));
  if (open) showMenu(false);
}
function updateCalendar() {
  const month = campusCalendar.current();
  document.querySelector('#current-month').textContent = month.name;
  panel.querySelector('input[value="' + campusCalendar.choice + '"]').checked = true;
  const scene = campusCalendar.scene;
  calendarToggle.title = 'Campus themes · ' + scene.name;
  document.dispatchEvent(new Event('campus-season'));
}
calendarToggle.addEventListener('click', event => {
  showCalendar(panel.hidden);
  if (!panel.hidden && event.detail === 0) panel.querySelector(':checked').focus();
});
panel.addEventListener('change', event => {
  campusCalendar.select(event.target.value);
  updateCalendar();
});
calendar.addEventListener('keydown', event => {
  if (event.key === 'Escape' || (event.key === 'Enter' && event.target !== calendarToggle)) {
    event.preventDefault();
    showCalendar(false);
    calendarToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!calendar.contains(event.target)) showCalendar(false);
});
calendar.addEventListener('focusout', event => {
  if (event.relatedTarget && !calendar.contains(event.relatedTarget)) showCalendar(false);
});

// Check at local midnight and when a suspended tab becomes visible again.
let midnight;
function syncDate() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  clearTimeout(midnight);
  midnight = setTimeout(syncDate, tomorrow - now + 100);
  updateCalendar();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncDate(); });
window.addEventListener('pageshow', event => { if (event.persisted) syncDate(); });
syncDate();
calendar.hidden = false;
