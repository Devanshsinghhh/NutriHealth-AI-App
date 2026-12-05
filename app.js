const search = document.querySelector('#search');
const meal = document.querySelector('#meal');
const grid = document.querySelector('#food-grid');
const more = document.querySelector('#more');
const empty = document.querySelector('#empty');
let foods = [];
let visible = 12;
let categoryFilter = 'all';
document.querySelectorAll('.category-pills button').forEach(button => button.addEventListener('click', () => {
  categoryFilter = button.dataset.category;
  document.querySelectorAll('.category-pills button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  visible = 12; render();
}));

function format(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Number(number.toFixed(1)).toString() : '—';
}

function card(food) {
  const article = document.createElement('article');
  article.className = 'food-card';
  const top = document.createElement('div');
  top.className = 'food-card-top';
  const info = document.createElement('div');
  const category = document.createElement('span');
  category.className = 'food-category';
  category.textContent = food.category;
  const title = document.createElement('h3');
  title.textContent = food.name;
  info.append(title, category);
  const kcal = document.createElement('div');
  kcal.className = 'kcal';
  const energy = document.createElement('strong');
  energy.textContent = 'APK data';
  const unit = document.createElement('small');
  unit.textContent = 'kcal';
  kcal.append(energy, unit);
  top.append(info, kcal);
  const macros = document.createElement('div');
  macros.className = 'food-macros';
  for (const [label, key] of [['Cal', 'calories'], ['P', 'protein'], ['C', 'carbs'], ['F', 'fat'], ['Fiber', 'fiber'], ['Sugar', 'sugar'], ['Na', 'sodium']]) {
    const group = document.createElement('div');
    const caption = document.createElement('small');
    caption.textContent = label;
    const amount = document.createElement('b');
    amount.textContent = `${format(food[key])}${key === 'calories' ? ' kcal' : key === 'sodium' ? 'mg' : 'g'}`;
    group.append(caption, amount);
    macros.append(group);
  }
  article.append(top, macros);
  return article;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase();
  const filtered = foods.filter(food => (meal.value === 'all' || food.meal === meal.value) && (categoryFilter === 'all' || `${food.name} ${food.category}`.toLowerCase().includes(categoryFilter)) && `${food.name} ${food.category}`.toLocaleLowerCase().includes(query));
  grid.replaceChildren(...filtered.slice(0, visible).map(card));
  document.querySelector('#result-count').textContent = `Showing ${filtered.length} foods with listed nutrition`;
  more.hidden = filtered.length <= visible;
  empty.hidden = filtered.length !== 0;
}

fetch('foods.json').then(response => {
  if (!response.ok) throw new Error('Could not load foods');
  return response.json();
}).then(data => {
  foods = data;
  document.querySelector('#food-count').textContent = foods.length;
  for (const name of [...new Set(foods.map(food => food.meal).filter(Boolean))].sort()) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    meal.append(option);
  }
  render();
}).catch(() => {
  document.querySelector('#result-count').textContent = 'Could not load food data. Serve this folder with a local web server.';
});

search.addEventListener('input', () => { visible = 12; render(); });
meal.addEventListener('change', () => { visible = 12; render(); });
more.addEventListener('click', () => { visible += 12; render(); });
