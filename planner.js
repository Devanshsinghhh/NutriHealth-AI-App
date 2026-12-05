import { estimate, generatePlan } from './planner-engine.mjs?v=4';

const form = document.querySelector('#profile-form');
const panels = [...document.querySelectorAll('.step-panel')];
const steps = [...document.querySelectorAll('#step-list li')];
const error = document.querySelector('#form-error');
const next = document.querySelector('#next-step');
const previous = document.querySelector('#previous-step');
const generate = document.querySelector('#generate-plan');
const output = document.querySelector('#plan-output');
const restore = document.querySelector('#restore-plan');
const clearSaved = document.querySelector('#clear-saved');
let currentStep = 0;
let foods = null;
let current = null;
let dayIndex = 0;

fetch('foods.json').then(response => {
  if (!response.ok) throw new Error('Food data is unavailable.');
  return response.json();
}).then(data => { foods = data; }).catch(() => {
  showError('Food data could not load. Start this page using a local server and refresh.');
});

try { restore.hidden = clearSaved.hidden = !localStorage.getItem('nutrihealth-saved-plan-v1'); } catch { restore.hidden = clearSaved.hidden = true; }

function showError(message) { error.textContent = message; error.hidden = false; }
function clearError() { error.textContent = ''; error.hidden = true; }
function profileFromForm() {
  const data = new FormData(form);
  const conditions = data.getAll('condition');
  const allergies = data.getAll('allergy');
  if (conditions.includes('celiac') && !allergies.includes('gluten')) allergies.push('gluten');
  return {
    age: data.get('age'), sex: data.get('sex'), height: data.get('height'), weight: data.get('weight'),
    activity: data.get('activity'), goal: data.get('goal'), diet: data.get('diet'), conditions, allergies
  };
}

function showStep(index) {
  currentStep = index;
  panels.forEach((panel, i) => { panel.hidden = i !== index; });
  steps.forEach((step, i) => { step.classList.toggle('current', i === index); step.classList.toggle('done', i < index); if (i === index) step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current'); });
  previous.hidden = index === 0;
  next.hidden = index === panels.length - 1;
  generate.hidden = index !== panels.length - 1;
  if (index === panels.length - 1) { const profile = profileFromForm(); generate.textContent = profile.conditions.length || profile.allergies.length ? 'Open educational overview' : 'Generate sample chart'; }
  clearError();
  const heading = panels[index].querySelector('h3');
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  panels[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function checkBaseline() {
  const fields = [...panels[0].querySelectorAll('input:not([type=radio]),select')];
  const invalid = fields.find(field => !field.checkValidity());
  if (invalid) {
    showError('Complete your age, sex, height, weight, and activity level within the shown ranges.');
    invalid.focus();
    return false;
  }
  return true;
}

function textPair(label, value) {
  const dt = document.createElement('dt'); dt.textContent = label;
  const dd = document.createElement('dd'); dd.textContent = value;
  return [dt, dd];
}

function review() {
  const profile = profileFromForm();
  const summary = estimate(profile);
  const names = { sedentary: 'Sedentary', light: 'Lightly active', moderate: 'Moderately active', very: 'Very active', extra: 'Extra active', lose: 'Decrease weight', maintain: 'Maintain weight', gain: 'Increase weight' };
  const rows = [
    ['Age', `${profile.age} years`], ['Sex for estimate', profile.sex || '—'],
    ['Height / weight', `${profile.height} cm / ${profile.weight} kg`], ['Activity', names[profile.activity] || '—'],
    ['Goal', names[profile.goal] || '—'], ['Diet', profile.diet],
    ['Conditions', profile.conditions.length ? profile.conditions.join(', ') : 'None selected'],
    ['Allergies', profile.allergies.length ? profile.allergies.join(', ') : 'None selected']
  ];
  document.querySelector('#profile-review').replaceChildren(...rows.flatMap(([key, value]) => textPair(key, value)));
  const preview = document.querySelector('#estimate-preview');
  preview.replaceChildren();
  if (summary.errors.length || summary.blocked) {
    preview.textContent = summary.errors.length ? summary.errors.join(' ') : 'Individual review required. You can continue to the educational overview, but no automated diet chart or clinical target will be generated.';
    return;
  }
  const grid = document.createElement('div'); grid.className = 'estimate-grid';
  for (const [key, value] of [['BMR', `${summary.bmr} kcal`], ['TDEE', `${summary.maintenance} kcal`], ['BMI', `${summary.bmi}`], ['Target Cal', `${summary.target} kcal`]]) {
    const item = document.createElement('div'); item.append(stat(key, value)); grid.append(item);
  }
  const heading = document.createElement('h4'); heading.textContent = 'Target Macronutrient Breakdown';
  const macro = document.createElement('div'); macro.className = 'estimate-macros';
  for (const [key, value] of [['Protein', `${Math.round(summary.target * .2 / 4)}g`], ['Carbs', `${Math.round(summary.target * .5 / 4)}g`], ['Fats', `${Math.round(summary.target * .3 / 9)}g`]]) {
    const item = document.createElement('div'); item.append(stat(key, value)); macro.append(item);
  }
  const note = document.createElement('small'); note.textContent = 'Approximate display benchmarks; not individualized targets.';
  preview.append(grid, heading, macro, note);
}

next.addEventListener('click', () => {
  if (currentStep === 0 && !checkBaseline()) return;
  if (currentStep === 2 && !form.elements.diet.value) return showError('Choose a diet preference.');
  if (currentStep === 2) review();
  showStep(currentStep + 1);
});
previous.addEventListener('click', () => showStep(currentStep - 1));

function stat(label, value) {
  const box = document.createElement('div');
  const strong = document.createElement('strong'); strong.textContent = value;
  const caption = document.createElement('span'); caption.textContent = label;
  box.append(strong, caption);
  return box;
}

function renderDay(index) {
  dayIndex = index;
  const day = current.result.days[index];
  const tabs = document.querySelector('#day-tabs');
  tabs.replaceChildren(...current.result.days.map((entry, i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.role = 'tab'; button.textContent = `Day ${i + 1} (${entry.name.slice(0, 3)})`;
    button.setAttribute('aria-selected', String(i === index));
    button.addEventListener('click', () => renderDay(i));
    return button;
  }));
  const detail = document.querySelector('#day-detail');
  detail.replaceChildren();
  const heading = document.createElement('div'); heading.className = 'day-summary';
  const title = document.createElement('h4'); title.textContent = `${day.name} Daily Summary`;
  const targetKcal = current.result.summary.target;
  const percentage = Math.round(day.totals.calories / targetKcal * 100);
  const totals = document.createElement('span'); totals.textContent = `${day.totals.calories} / ${targetKcal} kcal · ${percentage}% of estimate`;
  const meter = document.createElement('div'); meter.className = 'day-meter'; meter.setAttribute('role', 'progressbar'); meter.setAttribute('aria-label', `${day.name} sample energy versus estimate`); meter.setAttribute('aria-valuemin', '0'); meter.setAttribute('aria-valuemax', String(Math.max(targetKcal, day.totals.calories))); meter.setAttribute('aria-valuenow', String(day.totals.calories)); meter.setAttribute('aria-valuetext', `${day.totals.calories} of ${targetKcal} kcal`);
  const fill = document.createElement('span'); fill.style.width = `${Math.min(100, percentage)}%`; meter.append(fill);
  const macros = document.createElement('div'); macros.className = 'day-summary-macros';
  for (const [key, value] of [['Protein', day.totals.protein], ['Carbs', day.totals.carbs], ['Fat', day.totals.fat], ['Fiber', day.totals.fiber]]) { const chip = document.createElement('span'); chip.textContent = `${key} ${value}g`; macros.append(chip); }
  heading.append(title, totals, meter, macros); detail.append(heading);
  const schedule = document.createElement('h4'); schedule.textContent = 'Sample meal schedule & nutrition'; detail.append(schedule);
  const list = document.createElement('div'); list.className = 'meal-list';
  const times = { Breakfast: '8:00 AM', Snack: '11:00 AM / 4:30 PM', Lunch: '1:30 PM', Dinner: '7:30 PM' };
  for (const [name, meal] of Object.entries(day.meals)) {
    const card = document.createElement('article'); card.className = 'meal-card';
    const head = document.createElement('div'); head.className = 'meal-head';
    const mealName = document.createElement('h5'); mealName.textContent = name;
    const kcal = document.createElement('strong'); kcal.textContent = times[name] || `${meal.totals.calories} kcal`;
    head.append(mealName, kcal);
    const contents = document.createElement('p'); contents.textContent = meal.items.join(' + ');
    const panel = document.createElement('div'); panel.className = 'nutrient-panel';
    const label = document.createElement('strong'); label.textContent = 'Nutritional Composition:';
    const chips = document.createElement('div'); chips.className = 'nutrient-chips';
    for (const [caption, value, css] of [['Calories', `${meal.totals.calories} kcal`, 'energy'], ['Protein', `${meal.totals.protein}g`, 'protein'], ['Carbs', `${meal.totals.carbs}g`, 'carbs'], ['Fat', `${meal.totals.fat}g`, 'fat'], ['Fiber', `${meal.totals.fiber}g`, 'fiber'], ['Sugar', `${meal.totals.sugar ?? '—'}g`, 'sugar'], ['Sodium', `${meal.totals.sodium ?? '—'}mg`, 'sodium'], ['Suggested water', `${meal.totals.water ?? '—'}ml`, 'carbs']]) {
      const chip = document.createElement('span'); chip.className = `nutrient-chip ${css}`; chip.textContent = `${caption}: ${value}`; chips.append(chip);
    }
    panel.append(label, chips);
    const portions = document.createElement('small'); portions.textContent = `Approx. ${meal.servings}× each listed serving. Values come from the APK's unverified food CSV.`;
    card.append(head, contents, panel, portions); list.append(card);
  }
  detail.append(list);
}

function renderPlan() {
  const { profile, result } = current;
  const { summary, days } = result;
  output.hidden = false;
  const goalName = { lose: 'Decrease Weight', maintain: 'Maintain Weight', gain: 'Increase Weight' };
  document.querySelector('#plan-subtitle').textContent = days.length
    ? `Healthy / General • ${goalName[profile.goal]} · approximate servings`
    : 'Educational overview · individual review required';
  document.querySelector('#plan-stats').replaceChildren(...(summary.blocked
    ? [stat('Plan status', 'Individual review'), stat('Food guidance', 'Educational only')]
    : [stat('Estimated BMI', summary.bmi ?? '—'), stat('Estimated resting energy', summary.bmr ? `${summary.bmr} kcal` : '—'), stat('Estimated maintenance', summary.maintenance ? `${summary.maintenance} kcal` : '—'), stat('Sample daily goal', summary.target ? `${summary.target} kcal` : '—')]));
  const notes = document.querySelector('#plan-notes');
  notes.replaceChildren(...summary.notes.map(message => {
    const p = document.createElement('p'); p.textContent = message; return p;
  }));
  document.querySelector('#day-tabs').hidden = days.length === 0;
  document.querySelector('#day-detail').hidden = days.length === 0;
  document.querySelector('#print-plan').disabled = days.length === 0;
  document.querySelector('#regenerate-plan').disabled = days.length === 0;
  if (days.length) {
    renderDay(Math.min(dayIndex, days.length - 1));
    renderPrintChart(days);
  }
  else { document.querySelector('#day-tabs').replaceChildren(); document.querySelector('#day-detail').replaceChildren(); document.querySelector('#print-chart').replaceChildren(); }
  output.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.dispatchEvent(new CustomEvent('nutrihealth:plan', { detail: current }));
}

function renderPrintChart(days) {
  const container = document.querySelector('#print-chart');
  container.replaceChildren(...days.map(day => {
    const section = document.createElement('section'); section.className = 'print-day';
    const heading = document.createElement('h4'); heading.textContent = `${day.name} — ${day.totals.calories} kcal`;
    const table = document.createElement('table');
    const header = document.createElement('tr');
    for (const label of ['Meal', 'Foods', 'Serving multiplier', 'Calories']) {
      const th = document.createElement('th'); th.textContent = label; header.append(th);
    }
    table.append(header);
    for (const [name, meal] of Object.entries(day.meals)) {
      const row = document.createElement('tr');
      for (const value of [name, meal.items.join(' + '), `${meal.servings}×`, `${meal.totals.calories} kcal`]) {
        const td = document.createElement('td'); td.textContent = value; row.append(td);
      }
      table.append(row);
    }
    section.append(heading, table); return section;
  }));
}

form.addEventListener('submit', event => {
  event.preventDefault(); clearError();
  if (!checkBaseline()) { showStep(0); showError('Check the baseline fields.'); return; }
  if (!foods) return showError('Food data is still loading. Please try again shortly.');
  const profile = profileFromForm();
  const result = generatePlan(profile, foods);
  if (result.summary.errors.length) return showError(result.summary.errors.join(' '));
  current = { profile, result }; dayIndex = 0;
  renderPlan();
});

document.addEventListener('nutrihealth:regenerate', event => {
  if (!current || !foods || current.result.summary.blocked) return;
  const seed = Number(event.detail?.seed) || 1;
  current.result = generatePlan(current.profile, foods, seed);
  dayIndex = 0;
  document.querySelector('#save-plan').textContent = 'Save plan';
  renderPlan();
});

document.querySelector('#save-plan').addEventListener('click', event => {
  if (!current) return;
  try {
    localStorage.setItem('nutrihealth-saved-plan-v1', JSON.stringify(current));
    restore.hidden = clearSaved.hidden = false;
    event.currentTarget.textContent = 'Saved on this device ✓';
    document.querySelector('#saved-status').textContent = 'Saved in this browser.';
  } catch { alert('This browser could not save the plan locally.'); }
});
document.querySelector('#print-plan').addEventListener('click', () => window.print());
document.querySelector('#download-plan').addEventListener('click', () => {
  if (!current) return;
  const blob = new Blob([JSON.stringify(current, null, 2)], { type: 'application/json' });
  const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'nutrihealth-sample-plan.json'; link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
restore.addEventListener('click', () => {
  try {
    const saved = JSON.parse(localStorage.getItem('nutrihealth-saved-plan-v1'));
    if (!saved?.result?.summary || !saved?.profile) throw new Error('Invalid saved data');
    if (!foods) return showError('Food data is still loading. Please try again shortly.');
    // Rebuild from the current rules; an older saved chart must not bypass condition restrictions.
    current = { profile: saved.profile, result: generatePlan(saved.profile, foods) };
    if (current.result.summary.errors.length) throw new Error('Invalid saved profile');
    dayIndex = 0; renderPlan();
  } catch { showError('The saved plan could not be opened. Generate a new plan.'); }
});
clearSaved.addEventListener('click', () => {
  try {
    localStorage.removeItem('nutrihealth-saved-plan-v1');
    restore.hidden = clearSaved.hidden = true;
    document.querySelector('#save-plan').textContent = 'Save plan';
    document.querySelector('#saved-status').textContent = 'Saved copy deleted from this browser.';
  } catch { showError('This browser could not delete the saved plan.'); }
});
