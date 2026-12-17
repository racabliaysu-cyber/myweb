const recipes = window.recipeData || [];
const imageRoot = 'assets/images/';
const header = document.querySelector('#site-header');
const footer = document.querySelector('#site-footer');
const currentPage = location.pathname.split('/').pop() || 'index.html';

if (header) {
  header.innerHTML = `<header class="site-header"><a class="brand" href="index.html"><img src="${imageRoot}logo.svg" alt="Healthy Recipe Finder home"></a><button class="menu-toggle" aria-label="Open navigation" aria-expanded="false"><img src="${imageRoot}icon-hamburger-menu.svg" alt=""></button><nav class="main-nav" aria-label="Main navigation"><a class="${currentPage === 'index.html' ? 'active' : ''}" href="index.html">Home</a><a class="${currentPage === 'about.html' ? 'active' : ''}" href="about.html">About</a><a class="${currentPage === 'recipes.html' || currentPage === 'recipe.html' ? 'active' : ''}" href="recipes.html">Recipes</a></nav><a class="button header-cta" href="recipes.html">Browse recipes</a></header>`;
  const toggle = header.querySelector('.menu-toggle');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    header.querySelector('.main-nav').classList.toggle('is-open', !open);
  });
}
if (footer) footer.innerHTML = `<footer class="site-footer wrap"><a class="footer-brand" href="index.html">Made with <span>❤️</span> and <span>🥑</span></a><div class="social-links"><a href="https://www.instagram.com/" aria-label="Instagram"><img src="${imageRoot}icon-instagram.svg" alt=""></a><a href="https://bsky.app/" aria-label="Bluesky"><img src="${imageRoot}icon-bluesky.svg" alt=""></a><a href="https://www.tiktok.com/" aria-label="TikTok"><img src="${imageRoot}icon-tiktok.svg" alt=""></a></div></footer>`;

const formatTime = (mins) => `${mins} min${mins === 1 ? '' : 's'}`;

function recipeCard(recipe) {
  return `<article class="recipe-card"><a class="card-image" href="recipe.html?slug=${encodeURIComponent(recipe.slug)}" aria-label="View ${recipe.title}"><img src="${recipe.image.small}" alt="${recipe.title}" loading="lazy"></a><div class="card-content"><h2><a href="recipe.html?slug=${encodeURIComponent(recipe.slug)}">${recipe.title}</a></h2><p class="card-description">${recipe.overview}</p><div class="card-meta"><span><img src="${imageRoot}icon-servings.svg" alt="">Serves ${recipe.servings}</span><span><img src="${imageRoot}icon-prep-time.svg" alt="">Prep ${formatTime(recipe.prepMinutes)}</span><span><img src="${imageRoot}icon-cook-time.svg" alt="">Cook ${formatTime(recipe.cookMinutes)}</span></div><a class="button card-button" href="recipe.html?slug=${encodeURIComponent(recipe.slug)}">View recipe <span aria-hidden="true">→</span></a></div></article>`;
}

const grid = document.querySelector('#recipe-grid');
if (grid) {
  const search = document.querySelector('#recipe-search');
  const prep = document.querySelector('#prep-filter');
  const cook = document.querySelector('#cook-filter');
  const count = document.querySelector('#result-count');
  const empty = document.querySelector('#empty-state');
  function render() {
    const term = search.value.trim().toLocaleLowerCase();
    const prepLimit = prep.value === 'all' ? Infinity : Number(prep.value);
    const cookLimit = cook.value === 'all' ? Infinity : Number(cook.value);
    const matches = recipes.filter((recipe) => {
      const searchable = `${recipe.title} ${recipe.overview} ${recipe.ingredients.join(' ')}`.toLocaleLowerCase();
      return searchable.includes(term) && recipe.prepMinutes <= prepLimit && recipe.cookMinutes <= cookLimit;
    });
    grid.innerHTML = matches.map(recipeCard).join('');
    count.textContent = `Showing ${matches.length} ${matches.length === 1 ? 'recipe' : 'recipes'}`;
    empty.hidden = matches.length > 0;
    grid.hidden = matches.length === 0;
  }
  [search, prep, cook].forEach((control) => control.addEventListener(control === search ? 'input' : 'change', render));
  document.querySelector('#clear-filters').addEventListener('click', () => { search.value = ''; prep.value = 'all'; cook.value = 'all'; render(); search.focus(); });
  render();
}

const detail = document.querySelector('#recipe-detail');
if (detail) {
  const recipe = recipes.find((item) => item.slug === new URLSearchParams(location.search).get('slug'));
  if (!recipe) {
    detail.innerHTML = `<section class="not-found"><p class="eyebrow">Recipe unavailable</p><h1>We couldn’t find that dish</h1><p>Head back to the collection and choose another recipe.</p><a class="button" href="recipes.html">Browse recipes</a></section>`;
    document.title = 'Recipe not found | Healthy Recipe Finder';
  } else {
    document.title = `${recipe.title} | Healthy Recipe Finder`;
    const others = recipes.filter((item) => item.id !== recipe.id).slice(0, 3);
    detail.innerHTML = `<a class="back-link" href="recipes.html">← All recipes</a><header class="detail-hero"><div><p class="eyebrow">Simple food, full of flavor</p><h1>${recipe.title}</h1><p>${recipe.overview}</p><div class="detail-meta"><span><img src="${imageRoot}icon-servings.svg" alt="">Serves ${recipe.servings}</span><span><img src="${imageRoot}icon-prep-time.svg" alt="">Prep ${formatTime(recipe.prepMinutes)}</span><span><img src="${imageRoot}icon-cook-time.svg" alt="">Cook ${formatTime(recipe.cookMinutes)}</span></div></div><img class="detail-image" src="${recipe.image.large}" alt="${recipe.title}"></header><div class="detail-columns"><section class="ingredients-panel"><p class="eyebrow">What you’ll need</p><h2>Ingredients</h2><ul>${recipe.ingredients.map((item) => `<li><img src="${imageRoot}icon-bullet-point.svg" alt="">${item}</li>`).join('')}</ul></section><section class="method-panel"><p class="eyebrow">Let’s get cooking</p><h2>Method</h2><ol>${recipe.instructions.map((step, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span><p>${step}</p></li>`).join('')}</ol></section></div><section class="related"><p class="eyebrow">Keep the inspiration going</p><h2>More recipes to try</h2><div class="recipe-grid">${others.map(recipeCard).join('')}</div></section>`;
  }
}
