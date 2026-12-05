const tabs = [...document.querySelectorAll('.dashboard-tabs button')];
const views = new Map(tabs.map(button => [button.dataset.view, document.querySelector(`#view-${button.dataset.view}`)]));
let activeView = 'chart';
let current = null;
let regeneration = 0;

function selectView(name) {
  if (tabs.find(button => button.dataset.view === name)?.disabled) return;
  activeView = name;
  for (const button of tabs) { const selected = button.dataset.view === name; button.setAttribute('aria-selected', String(selected)); button.tabIndex = selected ? 0 : -1; }
  for (const [key, section] of views) section.hidden = key !== name;
}

tabs.forEach(button => button.addEventListener('click', () => selectView(button.dataset.view)));
document.querySelector('.dashboard-tabs').addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const available = tabs.filter(button => !button.disabled);
  const index = available.indexOf(document.activeElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? available.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + available.length) % available.length;
  available[next].focus(); selectView(available[next].dataset.view);
});

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function average(days, key) {
  return days.length ? Math.round(days.reduce((total, day) => total + (Number(day.totals[key]) || 0), 0) / days.length) : 0;
}

function overview({ profile, result }) {
  const target = document.querySelector('#overview-content');
  const names = { sedentary: 'Sedentary', light: 'Lightly active', moderate: 'Moderately active', very: 'Very active', extra: 'Extra active', lose: 'Decrease weight', maintain: 'Maintain weight', gain: 'Increase weight' };
  const hero = element('div', undefined, 'overview-hero');
  const left = element('div');
  left.append(element('span', 'YOUR PLAN AT A GLANCE', 'overview-label'));
  left.append(element('strong', result.days.length ? `${average(result.days, 'calories')} kcal` : 'Needs review'));
  left.append(element('p', result.days.length ? 'Average energy in the sample chart per day' : 'No automated chart for this profile'));
  const right = element('div', undefined, 'overview-icon'); right.textContent = '✳';
  hero.append(left, right);
  const details = element('div', undefined, 'overview-grid');
  for (const [label, value] of [
    ['Activity', names[profile.activity] || '—'], ['Weight goal', names[profile.goal] || '—'],
    ['Food preference', profile.diet], ['Health flags', profile.conditions.length ? profile.conditions.join(', ') : 'None selected'],
    ['Named exclusions', profile.allergies.length ? profile.allergies.join(', ') : 'None selected'],
    ['Estimated energy', result.summary.blocked ? 'Individual review required' : `${result.summary.maintenance} kcal/day maintenance`]
  ]) {
    const card = element('div', undefined, 'overview-item');
    card.append(element('span', label), element('strong', value)); details.append(card);
  }
  const note = element('p', result.summary.blocked ? 'Educational information only. The selected health condition or food restriction needs individual review. Check ingredients, labels and cross-contact; ask a qualified clinician or dietitian before using a meal plan.' : 'Review ingredient labels and preparation details. The generated chart is an approximate sample.', 'overview-footer');
  target.replaceChildren(hero, details, note);
  if (result.summary.blocked) {
    const resources = element('div', undefined, 'clinical-resources');
    resources.append(element('h5', 'Learn more from clinical sources'));
    const links = [['NIDDK: healthy eating and weight management', 'https://www.niddk.nih.gov/health-information/weight-management/healthy-eating-physical-activity-for-life']];
    if (profile.conditions.includes('kidney')) links.push(['NIDDK: kidney disease and nutrition', 'https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/healthy-eating-adults-chronic-kidney-disease']);
    if (profile.conditions.includes('diabetes')) links.push(['American Diabetes Association: meal planning', 'https://diabetes.org/food-nutrition/meal-planning']);
    if (profile.allergies.length) links.push(['Food Allergy Research & Education: avoiding cross-contact', 'https://www.foodallergy.org/resources/avoiding-cross-contact']);
    for (const [label, url] of links) {
      const link = element('a', `${label} ↗`); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; resources.append(link);
    }
    target.append(resources);
  }
}

function metric(label, actual, target, suffix, color) {
  const box = element('div', undefined, 'analytics-item');
  const header = element('div', undefined, 'analytics-row');
  header.append(element('strong', label), element('span', `${actual}${suffix} / ${target}${suffix} target`));
  const track = element('div', undefined, 'analytics-track');
  const fill = element('span', undefined, `analytics-fill ${color}`);
  fill.style.width = `${Math.min(100, Math.max(0, (actual / Math.max(target, 1)) * 100))}%`;
  track.append(fill); box.append(header, track); return box;
}

function observedMetric(label, value, unit) {
  const box = element('div', undefined, 'analytics-item');
  const row = element('div', undefined, 'analytics-row');
  row.append(element('strong', label), element('span', `${value} ${unit} recorded`));
  box.append(row); return box;
}

function analytics({ result }) {
  const container = document.querySelector('#analytics-content');
  const days = result.days;
  if (!days.length) { container.replaceChildren(element('p', 'No chart is available for analysis.')); return; }
  const day = days[document.querySelector('#day-tabs button[aria-selected=true]') ? [...document.querySelectorAll('#day-tabs button')].findIndex(button => button.getAttribute('aria-selected') === 'true') : 0] || days[0];
  const avg = day.totals;
  const energy = result.summary.target;
  const metrics = element('div', undefined, 'analytics-list');
  metrics.append(
    metric('Daily Energy (kcal)', avg.calories, energy, ' kcal', 'green'),
    metric('Protein (g)', avg.protein, Math.round(energy * 0.2 / 4), ' g', 'green'),
    metric('Carbohydrates (g)', avg.carbs, Math.round(energy * 0.5 / 4), ' g', 'blue'),
    metric('Fats (g)', avg.fat, Math.round(energy * 0.3 / 9), ' g', 'gold'),
    metric('Dietary Fiber (g)', avg.fiber, 30, ' g', 'purple')
  );
  if (Number.isFinite(avg.sodium)) metrics.append(observedMetric('Sodium Intake (mg)', avg.sodium, 'mg'));
  if (Number.isFinite(avg.sugar)) metrics.append(observedMetric('Sugars (g)', avg.sugar, 'g'));
  const foot = element('p', `${day.name} chart totals from the APK's unverified CSV. Macro splits (20% protein, 50% carbohydrate, 30% fat) and fiber are display references, not individualized prescriptions. Total sugar is not the same as added sugar.`, 'analytics-foot');
  const week = element('div', undefined, 'weekly-bars');
  week.append(element('h5', 'Daily energy across the week'));
  const bars = element('div', undefined, 'weekly-grid');
  const max = Math.max(energy, ...days.map(day => day.totals.calories));
  for (const day of days) {
    const col = element('div', undefined, 'weekly-column');
    const value = element('span', `${day.totals.calories}`);
    const bar = element('div', undefined, 'weekly-bar'); bar.style.height = `${Math.max(12, day.totals.calories / max * 120)}px`;
    col.append(value, bar, element('small', day.name.slice(0, 3))); bars.append(col);
  }
  week.append(bars); container.replaceChildren(metrics, foot, week);
}

function addMessage(text, who) {
  const box = element('div', text, `guide-message ${who}`);
  const log = document.querySelector('#guide-messages');
  log.append(box); log.scrollTop = log.scrollHeight;
}

function answer(question) {
  if (!current) return 'Generate a profile and chart first so I can explain the displayed estimates.';
  const q = question.toLocaleLowerCase();
  const { profile, result } = current;
  if (/allerg|intoleran|ingredient|safe food/.test(q)) return `You selected ${profile.allergies.length ? profile.allergies.join(', ') : 'no named allergies'}. The planner filters some food names, but the dataset has no full ingredients or cross-contact details. Check each product label and preparation; this chart cannot verify safety.`;
  if (/disease|condition|diabet|kidney|heart|blood pressure|clinical|treat|pregnan/.test(q)) return `Selected conditions: ${profile.conditions.length ? profile.conditions.join(', ') : 'none'}. For any selected condition, this app gives educational information and withholds automated charts. Ask a qualified clinician or registered dietitian to review individual nutrition needs.`;
  if (/macro|protein|carb|fat|fiber/.test(q)) return result.days.length ? `The sample chart averages ${average(result.days, 'protein')} g protein, ${average(result.days, 'carbs')} g carbohydrate, ${average(result.days, 'fat')} g fat, and ${average(result.days, 'fiber')} g fiber daily. These are sums of the APK dataset values, not a verified analysis of your prepared meals.` : 'A chart is unavailable for this profile, so there are no meal macro totals to summarize.';
  if (/calor|energy|bmr|tdee|target|maintain|weight/.test(q)) return result.summary.blocked ? 'A general equation can estimate energy use, but this site does not set a calorie or nutrient target when a health condition is selected. Review your needs with a qualified clinician or registered dietitian.' : `Resting energy is estimated at ${result.summary.bmr} kcal/day. The activity-adjusted maintenance estimate is ${result.summary.maintenance} kcal/day, and the sample goal is ${result.summary.target} kcal/day. The calculation is approximate; it is not a clinical target.`;
  if (/plan|chart|meal|day|food/.test(q)) return result.days.length ? `Open the 7-day chart tab to inspect each meal. Each listed food uses an approximate serving multiplier, and the daily total can differ from the sample goal. Use the Food explorer below to inspect the source entries.` : 'No automated chart was generated for this profile. Review the notice above and ask a qualified professional for an individualized plan.';
  return 'I can explain your energy estimate, the chart and macros, allergy limitations, and why some health conditions need professional review. Choose a topic above or ask a question about one of those areas.';
}

function ask(question) {
  const value = question.trim(); if (!value) return;
  addMessage(value, 'person'); addMessage(answer(value), 'guide');
}

document.querySelectorAll('.guide-suggestions button').forEach(button => button.addEventListener('click', () => ask(button.dataset.question)));
document.querySelector('#guide-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#guide-question'); ask(input.value); input.value = '';
});

document.querySelector('#regenerate-plan').addEventListener('click', () => {
  regeneration += 1;
  document.dispatchEvent(new CustomEvent('nutrihealth:regenerate', { detail: { seed: regeneration } }));
  selectView('chart');
});

document.addEventListener('nutrihealth:plan', event => {
  current = event.detail;
  overview(current); analytics(current);
  const blocked = !current.result.days.length;
  for (const button of tabs) if (button.dataset.view === 'chart' || button.dataset.view === 'analytics') { button.disabled = blocked; button.title = blocked ? 'An individual review is required before a chart is available' : ''; }
  selectView(blocked ? 'overview' : activeView);
  document.querySelector('#guide-messages').replaceChildren();
  addMessage(blocked ? 'This overview is educational. The selected condition or allergy needs individual review before you use a diet plan.' : 'Your sample chart is ready. Choose a suggested topic or ask how the estimates were made.', 'guide');
});
