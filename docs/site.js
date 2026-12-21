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
