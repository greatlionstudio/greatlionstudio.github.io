const reader = document.querySelector('.reader');
const contents = document.querySelector('.contents');
const comparison = document.querySelector('.compare');
const comparisonLanguages = { '#karsilastir': 'tr', '#compare': 'en' };
const languages = document.querySelectorAll('.language a');
const pageLinks = document.querySelectorAll('a[href$=".html"]');

function showContents(article, lang) {
  const title = lang === 'tr' ? 'Bu sayfada' : 'On this page';
  const heading = document.createElement('h2');
  heading.textContent = title;
  const nav = document.createElement('nav');
  nav.className = 'toc';
  nav.setAttribute('aria-label', title);
  for (const section of article.querySelectorAll('section')) {
    const link = document.createElement('a');
    link.href = '#' + section.id;
    link.append(...section.querySelector('h2').cloneNode(true).childNodes);
    nav.append(link);
  }
  const details = document.createElement('details');
  details.className = 'jump';
  const label = document.createElement('summary');
  label.textContent = title;
  details.append(label, nav.cloneNode(true));
  contents.replaceChildren(heading, nav, details);
}

function renderPage() {
  const route = location.hash.match(/^#(tr|en)(?:-(\d+))?$/);
  const comparisonLanguage = comparison && comparisonLanguages[location.hash];
  const lang = route?.[1] || comparisonLanguage || (navigator.language.startsWith('tr') ? 'tr' : 'en');
  document.documentElement.lang = lang;
  document.documentElement.classList.add('ready');
  for (const link of languages) {
    if (!comparisonLanguage && link.lang === lang) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  for (const link of pageLinks) link.hash = lang;
  if (!reader) return;
  const article = reader.querySelector(`.document[lang="${lang}"]`);
  document.title = article.querySelector('h1').textContent + ' — Great Lion Studio';
  reader.classList.toggle('parallel', Boolean(comparisonLanguage));
  if (comparison) {
    comparison.href = comparisonLanguage ? '#' + lang : lang === 'tr' ? '#karsilastir' : '#compare';
    comparison.querySelector('.tr').textContent = comparisonLanguage ? 'Tek dil' : 'Karşılaştır';
    comparison.querySelector('.en').textContent = comparisonLanguage ? 'Single language' : 'Compare';
  }
  if (contents.lang !== lang) {
    contents.lang = lang;
    showContents(article, lang);
  }
  contents.querySelector('details').open = false;
  for (const link of contents.querySelectorAll('a')) {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (route?.[2]) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  else if (location.hash) window.scrollTo(0, 0);
}

for (const article of document.querySelectorAll('.document')) {
  article.removeAttribute('id');
  article.querySelectorAll('section').forEach((section, index) => {
    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    section.querySelector('h2').prepend(number);
    section.style.setProperty('--row', index + 1);
  });
}
renderPage();
window.addEventListener('hashchange', renderPage);
