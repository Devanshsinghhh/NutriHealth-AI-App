const search = document.querySelector('#search');
const meal = document.querySelector('#meal');
const sourceFilter = document.querySelector('#source');
const grid = document.querySelector('#food-grid');
const more = document.querySelector('#more');
const empty = document.querySelector('#empty');
const clearSimilar = document.querySelector('#clear-similar');
const sortFoods = document.querySelector('#sort-foods');
let foods = [];
let apkFoods = [];
let model = null;
let similarTo = null;
let visible = 12;
let categoryFilter = 'all';

document.querySelectorAll('.category-pills button').forEach(button => button.addEventListener('click', () => {
  categoryFilter = button.dataset.category;
  document.querySelectorAll('.category-pills button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  similarTo = null; clearSimilar.hidden = true; visible = 12; render();
}));

function format(value) {
  if (value === null || value === undefined) return '—';
  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toFixed(1)).toString() : '—';
}
function normalized(food) {
  const per = Math.max(25, Number(food.calories) || 0) / 100;
  return model.features.map((key, i) => (Math.log1p(Math.min(10000, Math.max(0, (Number(food[key]) || 0) / per))) - model.mean[i]) / model.std[i]);
}
function distance(a, b) { return a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0); }

function card(food) {
  const article = document.createElement('article'); article.className = 'food-card';
  const top = document.createElement('div'); top.className = 'food-card-top';
  const info = document.createElement('div');
  const category = document.createElement('span'); category.className = 'food-category';
  category.textContent = `${food.category}${food.serving ? ` • per ${food.serving}` : ` • ${food.meal || 'listed serving'}`}`;
  const title = document.createElement('h3'); title.textContent = food.name; info.append(title, category);
  const badge = document.createElement('div'); badge.className = 'kcal';
  const source = document.createElement('strong'); source.textContent = food.source === 'UK CoFID 2021' ? 'UK CoFID' : food.source ? 'USDA' : 'APK data'; badge.append(source);
  top.append(info, badge);
  const macros = document.createElement('div'); macros.className = 'food-macros';
  for (const [label, key] of [['Cal', 'calories'], ['P', 'protein'], ['C', 'carbs'], ['F', 'fat'], ['Fiber', 'fiber'], ['Sugar', 'sugar'], ['Na', 'sodium']]) {
    const group = document.createElement('div');
    const caption = document.createElement('small'); caption.textContent = label;
    const amount = document.createElement('b');
    amount.textContent = `${format(food[key])}${food[key] == null ? '' : key === 'calories' ? ' kcal' : key === 'sodium' ? 'mg' : 'g'}`;
    group.append(caption, amount); macros.append(group);
  }
  article.append(top, macros);
  if (food.qualityFlags?.length) {
    const warning = document.createElement('p'); warning.className = 'food-quality-warning';
    warning.textContent = `Source data warning: ${food.qualityFlags.join('; ')}. Check the source before using these values.`;
    article.append(warning);
  }
  const extra = food.source === 'UK CoFID 2021'
    ? [['Iron', 'iron', 'mg'], ['Calcium', 'calcium', 'mg'], ['Potassium', 'potassium', 'mg'], ['Vitamin D', 'vitamin_d_ug', 'µg'], ['Vitamin B12', 'vitamin_b12_ug', 'µg'], ['Vitamin C', 'vitamin_c_mg', 'mg'], ['Folate', 'folate_ug', 'µg']]
    : food.source ? [] : [['Cholesterol', 'cholesterol', 'mg'], ['Suggested water', 'water', 'ml']];
  if (extra.length) {
    const details = document.createElement('details'); details.className = 'food-details';
    const summary = document.createElement('summary'); summary.textContent = 'More nutrients & source'; details.append(summary);
    const list = document.createElement('dl');
    for (const [label, key, unit] of extra) {
      const dt = document.createElement('dt'); dt.textContent = label;
      const dd = document.createElement('dd'); dd.textContent = `${format(food[key])}${food[key] == null ? '' : ` ${unit}`}`;
      list.append(dt, dd);
    }
    details.append(list);
    if (food.sourceUrl) {
      const link = document.createElement('a'); link.href = food.sourceUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.textContent = `${food.source} · food code ${food.sourceId}`; details.append(link);
    } else {
      const caption = document.createElement('small'); caption.textContent = 'Source: APK bundled CSV, per listed serving'; details.append(caption);
    }
    article.append(details);
  }
  if (model && food._index !== undefined) {
    const button = document.createElement('button'); button.className = 'similar-button'; button.type = 'button';
    button.textContent = 'Find similar nutrition →';
    button.addEventListener('click', () => {
      similarTo = food; clearSimilar.hidden = false; search.value = ''; meal.value = 'all';
      categoryFilter = 'all'; document.querySelectorAll('.category-pills button').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.category === 'all')));
      visible = 12; render(); document.querySelector('#explore').scrollIntoView({ behavior: 'smooth' });
    });
    article.append(button);
  }
  return article;
}
function render() {
  const query = search.value.trim().toLocaleLowerCase();
  let filtered = foods.filter(food => (sourceFilter.value === 'all' || (sourceFilter.value === 'apk' ? !food.source : food.source === sourceFilter.value)) && (meal.value === 'all' || food.meal === meal.value) && (categoryFilter === 'all' || `${food.name} ${food.category}`.toLowerCase().includes(categoryFilter)) && `${food.name} ${food.category}`.toLocaleLowerCase().includes(query));
  if (similarTo && model) {
    const reference = normalized(similarTo);
    filtered = apkFoods.filter(food => food._index !== similarTo._index && food.name !== similarTo.name && model.assignments[food._index] === model.assignments[similarTo._index]);
    filtered.sort((a, b) => distance(normalized(a), reference) - distance(normalized(b), reference));
  }
  if (!similarTo && sortFoods.value === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
  if (!similarTo && sortFoods.value === 'protein') filtered.sort((a, b) => (b.protein == null ? -1 : Number(b.protein)) - (a.protein == null ? -1 : Number(a.protein)));
  if (!similarTo && sortFoods.value === 'calories') filtered.sort((a, b) => (a.calories == null ? Infinity : Number(a.calories)) - (b.calories == null ? Infinity : Number(b.calories)));
  grid.replaceChildren(...filtered.slice(0, visible).map(card));
  document.querySelector('#result-count').textContent = similarTo ? `Nutritionally similar to ${similarTo.name} · exploratory grouping` : `Showing ${filtered.length} foods with listed nutrition`;
  more.hidden = filtered.length <= visible;
  empty.hidden = filtered.length !== 0;
}
async function load() {
  const response = await fetch('foods.json');
  if (!response.ok) throw new Error('Could not load foods');
  const sourceText = await response.text();
  apkFoods = JSON.parse(sourceText).map((food, _index) => ({ ...food, _index }));
  foods = [...apkFoods];
  for (const name of [...new Set(foods.map(food => food.meal).filter(Boolean))].sort()) {
    const option = document.createElement('option'); option.value = name; option.textContent = name; meal.append(option);
  }
  const [modelResult, usdaResult, cofidResult] = await Promise.allSettled([
    fetch('food-model.json').then(r => r.ok ? r.json() : null),
    fetch('foods-usda.json').then(r => r.ok ? r.json() : null),
    fetch('foods-cofid-manifest.json').then(async r => {
      if (!r.ok) return null;
      const manifest = await r.json();
      if (!Array.isArray(manifest.files) || manifest.files.length > 20) throw new Error('Invalid dataset manifest');
      const chunks = await Promise.all(manifest.files.map(async filename => {
        if (!/^foods-cofid-\d+\.json$/.test(filename)) throw new Error('Invalid dataset path');
        const response = await fetch(filename);
        if (!response.ok) throw new Error('Missing dataset chunk');
        return response.json();
      }));
      const records = chunks.flat();
      if (records.length !== manifest.records) throw new Error('Incomplete dataset');
      return records;
    })
  ]);
  if (modelResult.status === 'fulfilled' && modelResult.value?.rows === apkFoods.length && modelResult.value.assignments?.length === apkFoods.length && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sourceText));
    const hash = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
    if (hash === modelResult.value.datasetSha256) model = modelResult.value;
  }
  if (usdaResult.status === 'fulfilled' && Array.isArray(usdaResult.value)) foods.push(...usdaResult.value);
  if (cofidResult.status === 'fulfilled' && Array.isArray(cofidResult.value)) foods.push(...cofidResult.value);
  document.querySelector('#food-count').textContent = foods.length;
  document.querySelector('#source-note').textContent = `${apkFoods.length} APK entries per listed serving · ${cofidResult.status === 'fulfilled' && Array.isArray(cofidResult.value) ? cofidResult.value.length : 0} UK CoFID records per 100 g (some drinks per 100 ml)${usdaResult.status === 'fulfilled' && Array.isArray(usdaResult.value) ? ` · ${usdaResult.value.length} USDA entries` : ''}. The chart uses APK entries only.`;
  render();
}
load().catch(() => { document.querySelector('#result-count').textContent = 'Food data could not load'; document.querySelector('#source-note').textContent = 'Start this page with a local web server, then refresh.'; empty.hidden = false; });
search.addEventListener('input', () => { similarTo = null; clearSimilar.hidden = true; visible = 12; render(); });
meal.addEventListener('change', () => { similarTo = null; clearSimilar.hidden = true; visible = 12; render(); });
sourceFilter.addEventListener('change', () => { similarTo = null; clearSimilar.hidden = true; visible = 12; render(); });
more.addEventListener('click', () => { visible += 12; render(); });
clearSimilar.addEventListener('click', () => { similarTo = null; clearSimilar.hidden = true; render(); });
sortFoods.addEventListener('change', () => { visible = 12; render(); });
document.querySelector('#reset-filters').addEventListener('click', () => {
  search.value = ''; sourceFilter.value = meal.value = 'all'; sortFoods.value = 'default';
  categoryFilter = 'all'; similarTo = null; clearSimilar.hidden = true; visible = 12;
  document.querySelectorAll('.category-pills button').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.category === 'all')));
  render(); search.focus();
});

const mobileRoutes = [...document.querySelectorAll('.mobile-nav a')];
function updateMobileRoute() {
  const hash = location.hash.slice(1);
  const route = hash === 'explore' || hash === 'about' ? hash : 'planner';
  mobileRoutes.forEach(link => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', updateMobileRoute);
updateMobileRoute();
