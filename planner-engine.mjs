// A transparent sample planner. This is not the compiled Flutter app's algorithm.
export const ACTIVITY = Object.freeze({ sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725, extra: 1.9 });
export const MEAL_WEIGHTS = Object.freeze({ Breakfast: 0.25, Lunch: 0.3, Dinner: 0.3, Snack: 0.15 });
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const INGREDIENTS_UNVERIFIED = 'The source dataset lists food names and nutrients, not full ingredients or cross-contact information. Check every ingredient and food label before eating.';

const TEMPLATES = {
  Breakfast: [
    ['Oatmeal (1 cup cooked)', 'Banana', 'Greek Yogurt (plain 1 cup)'],
    ['Idli Sambhar (2 idlis + sambhar)', 'Banana', 'Almonds (1 oz)'],
    ['Poha (1 cup)', 'Scrambled Eggs (2 large)', 'Orange'],
    ['Tofu Scramble', 'Whole Wheat Toast (1 slice)', 'Apple'],
    ['Plain Dosa (1 medium)', 'Greek Yogurt (plain 1 cup)', 'Banana'],
    ['Oatmeal (1 cup cooked)', 'Blueberries (1/2 cup)', 'Almonds (1 oz)'],
    ['Avocado Toast (1 slice)', 'Hard-Boiled Egg (1 large)', 'Orange']
  ],
  Lunch: [
    ['Dal Tadka (1 cup)', 'Whole Wheat Chapati / Roti (1 pc)', 'Bell Pepper (1 medium red)'],
    ['Grilled Chicken Salad', 'Brown Rice (1 cup cooked)'],
    ['Tofu (4oz firm)', 'Brown Rice (1 cup cooked)', 'Bell Pepper (1 medium red)'],
    ['Quinoa Salad (1 cup)', 'Chickpeas (1/2 cup canned)', 'Apple'],
    ['Chicken Breast (4oz roasted)', 'Brown Rice (1 cup cooked)', 'Bell Pepper (1 medium red)'],
    ['Lentil Soup (1 can)', 'Whole Wheat Chapati / Roti (1 pc)', 'Carrot Sticks (1 cup)'],
    ['Caprese Salad', 'Chickpeas (1/2 cup canned)', 'Apple']
  ],
  Dinner: [
    ['Palak Paneer (1 cup)', 'White Rice (1 cup cooked)', 'Cucumber Salad (1/2 cup)'],
    ['Tofu Stir-fry', 'Wild Rice (1 cup cooked)'],
    ['Salmon (4oz grilled)', 'Quinoa (1 cup cooked)', 'Steamed Broccoli (1 cup)'],
    ['Moong Dal Khichdi (1 cup)', 'Steamed Broccoli (1 cup)', 'Tofu (4oz firm)'],
    ['Tandoori Chicken (1 breast 150g)', 'White Rice (1 cup cooked)', 'Cucumber Salad (1/2 cup)'],
    ['Tofu Stir-fry', 'Brown Rice (1 cup cooked)'],
    ['Chicken Curry (1 cup)', 'Whole Wheat Chapati / Roti (1 pc)', 'Cucumber Salad (1/2 cup)']
  ],
  Snack: [
    ['Apple', 'Almonds (1 oz)'],
    ['Greek Yogurt (plain 1 cup)', 'Blueberries (1/2 cup)'],
    ['Banana', 'Peanut Butter (2 tbsp)'],
    ['Sprouted Moong Salad (1 cup)', 'Orange'],
    ['Carrot Sticks (1 cup)', 'Hummus (2 tbsp)', 'Apple'],
    ['Hard-Boiled Egg (1 large)', 'Pear'],
    ['Mixed Nuts (1/4 cup)', 'Orange']
  ]
};

const ANIMAL = /chicken|turkey|beef|pork|bacon|sausage|fish|salmon|tuna|cod\b|shrimp|seafood|meat|egg|whey|gelatin|dairy|yogurt|milk|paneer|cheese|curd|cream|butter/i;
const VEGAN_ANIMAL = ANIMAL;
const ALLERGEN = {
  dairy: /milk|yogurt|paneer|cheese|curd|cream|butter|whey|dairy|lassi|dahi|caprese|palak paneer|smoothie/i,
  egg: /egg|mayonnaise|pancake|waffle/i,
  gluten: /wheat|toast|bread|chapati|roti|pita|crackers|pasta|noodle|bagel|muffin|sandwich|wrap|semolina/i,
  peanut: /peanut|mixed nuts/i,
  tree_nut: /almond|walnut|cashew|macadamia|mixed nuts|pine nuts/i,
  soy: /soy|tofu/i,
  fish: /fish|salmon|tuna|cod\b|tilapia|seafood/i,
  shellfish: /shrimp|prawn|clam|seafood/i
};

export function validateProfile(profile) {
  if (!profile || typeof profile !== 'object') return ['Enter a complete profile.'];
  const age = Number(profile.age), height = Number(profile.height), weight = Number(profile.weight);
  const errors = [];
  if (!profile.sex || !['female', 'male'].includes(profile.sex)) errors.push('Choose the sex used for the energy estimate.');
  if (!Number.isFinite(age) || age < 18 || age > 80) errors.push('Enter an age from 18 to 80 years.');
  if (!Number.isFinite(height) || height < 120 || height > 230) errors.push('Enter a height from 120 to 230 cm.');
  if (!Number.isFinite(weight) || weight < 30 || weight > 300) errors.push('Enter a weight from 30 to 300 kg.');
  if (!ACTIVITY[profile.activity]) errors.push('Choose an activity level.');
  if (!['lose', 'maintain', 'gain'].includes(profile.goal)) errors.push('Choose a weight goal.');
  if (!['omnivore', 'vegetarian', 'vegan'].includes(profile.diet)) errors.push('Choose a diet preference.');
  if (!Array.isArray(profile.conditions) || !Array.isArray(profile.allergies)) errors.push('Check the selected conditions and allergies.');
  if (profile.goal === 'lose' && Number.isFinite(height) && Number.isFinite(weight) && weight / ((height / 100) ** 2) < 18.5) errors.push('Weight-loss planning is unavailable when the estimated BMI is below 18.5.');
  return errors;
}

export function estimate(profile) {
  const errors = validateProfile(profile);
  if (errors.length) return { errors };
  const weight = Number(profile.weight), height = Number(profile.height), age = Number(profile.age);
  const bmi = weight / ((height / 100) ** 2);
  const bmr = 10 * weight + 6.25 * height - 5 * age + (profile.sex === 'male' ? 5 : -161);
  const maintenance = bmr * ACTIVITY[profile.activity];
  const adjustment = profile.goal === 'lose' ? -0.10 : profile.goal === 'gain' ? 0.10 : 0;
  const floor = profile.sex === 'female' ? 1200 : 1500;
  const target = Math.max(floor, Math.round((maintenance * (1 + adjustment)) / 10) * 10);
  const conditions = profile.conditions;
  const allergies = profile.allergies;
  const blocked = conditions.some(x => x !== 'none') || allergies.length > 0;
  const notes = blocked
    ? [conditions.some(x => x !== 'none') ? 'A health condition was selected. This app shows educational nutrition information, but does not generate a diet chart for this profile. A qualified clinician or registered dietitian should review individual needs first.' : 'An allergy or intolerance was selected. The food dataset lacks full ingredient and cross-contact records, so an automated chart cannot be verified safe. Review foods and labels with a qualified professional.']
    : ['Energy and portions are rough estimates. The APK food dataset has not been independently validated.', INGREDIENTS_UNVERIFIED];
  if (target === floor && maintenance * (1 + adjustment) < floor) notes.push('The estimate reached a conservative calorie floor. Discuss your energy needs with a professional.');
  return { errors: [], bmi: Math.round(bmi * 10) / 10, bmr: Math.round(bmr), maintenance: Math.round(maintenance), target, blocked, notes };
}

function allowed(name, profile) {
  if ((profile.diet === 'vegetarian' || profile.diet === 'vegan') && /chicken|turkey|beef|pork|bacon|sausage|fish|salmon|tuna|cod\b|shrimp|seafood|meat|egg/i.test(name)) return false;
  if (profile.diet === 'vegan' && VEGAN_ANIMAL.test(name)) return false;
  const allergies = Array.isArray(profile.allergies) ? profile.allergies : [];
  return allergies.every(key => !ALLERGEN[key]?.test(name));
}

function mealFromTemplate(templates, start, profile, foodMap, target) {
  for (let offset = 0; offset < templates.length; offset++) {
    const names = templates[(start + offset) % templates.length];
    if (!names.every(name => allowed(name, profile) && foodMap.has(name))) continue;
    const foods = names.map(name => foodMap.get(name));
    const base = foods.reduce((sum, food) => sum + food.calories, 0);
    if (base <= 0) continue;
    // A common multiplier keeps a recipe's proportions intact. It is only an approximate serving guide.
    const servings = Math.max(0.65, Math.min(2, Math.round((target / base) * 4) / 4));
    const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, water: 0 };
    for (const food of foods) for (const key of Object.keys(totals)) {
      if (key !== 'water') totals[key] += (Number(food[key]) || 0) * servings;
    }
    // Water_Intake is a suggested drink alongside a food, not food water content.
    totals.water = Math.max(0, ...foods.map(food => Number(food.water) || 0));
    for (const key of Object.keys(totals)) totals[key] = Math.round(totals[key]);
    return { items: foods.map(({ name }) => name), servings, totals };
  }
  return null;
}

export function generatePlan(profile, foods, seed = 0) {
  const summary = estimate(profile);
  if (summary.errors.length || summary.blocked) return { summary, days: [] };
  const map = new Map(foods.map(food => [food.name, food]));
  const days = DAYS.map((name, index) => {
    const meals = {};
    for (const [meal, weight] of Object.entries(MEAL_WEIGHTS)) {
      meals[meal] = mealFromTemplate(TEMPLATES[meal], index + seed * (meal === 'Lunch' ? 2 : meal === 'Snack' ? 3 : 1), profile, map, summary.target * weight);
    }
    if (Object.values(meals).some(meal => !meal)) return null;
    const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, water: 0 };
    for (const meal of Object.values(meals)) for (const key of Object.keys(totals)) totals[key] += meal.totals[key];
    return { name, meals, totals };
  });
  if (days.some(day => !day)) return { summary: { ...summary, notes: [...summary.notes, 'The selected restrictions leave too few known foods in the bundled dataset to make a sample chart.'], unavailable: true }, days: [] };
  return { summary, days };
}
