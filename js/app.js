// Connects the form, the formulas, the cards and the chart.

const MAX_MONTHS = 60;
const get = (id) => document.getElementById(id);

function findError(text, revenue, orderValue, start, end) {
  if (!(revenue > 0 && orderValue > 0)) return text.amountError;
  if (!start || !end || end <= start) return text.dateError;
  if (countMonths(start, end) > MAX_MONTHS) return text.lengthError;
  return '';
}

function showCard(name, value, percent, language) {
  get(`${name}-value`).textContent = value.toLocaleString(language);
  get(`${name}-percent`).textContent =
    `${percent.toLocaleString(language, { maximumFractionDigits: 2 })}%`;
  get(`${name}-bar`).style.width = `${percent}%`;
}

function showSlider(slider) {
  const fill = (slider.value - slider.min) / (slider.max - slider.min) * 100;
  slider.style.setProperty('--fill', `${fill}%`);
  get(`${slider.id}-value`).textContent = `${Number(slider.value).toFixed(2)}%`;
}

function update() {
  const language = get('language').value;
  const text = translations[language];
  const revenue = Number(get('revenue').value);
  const orderValue = Number(get('order').value);
  const leadRate = Number(get('lead-rate').value);
  const prospectRate = Number(get('prospect-rate').value);
  const start = get('start').value;
  const end = get('end').value;

  translatePage(language);
  get('flag').dataset.lang = language;
  document.querySelectorAll('.symbol').forEach((symbol) => {
    symbol.textContent = get('currency').value;
  });
  showSlider(get('lead-rate'));
  showSlider(get('prospect-rate'));

  // With invalid input, show the message and keep the last valid results
  const error = findError(text, revenue, orderValue, start, end);
  get('error').textContent = error;
  if (error) return;

  const funnel = calculateFunnel(revenue, orderValue, leadRate, prospectRate);
  showCard('prospects', funnel.prospects, 100, language);
  showCard('leads', funnel.leads, prospectRate, language);
  showCard('customers', funnel.customers, prospectRate * leadRate / 100, language);

  const rows = splitByMonth(funnel, countMonths(start, end));
  drawChart(get('chart'), rows, text, language);
  get('month-count').textContent = rows.length;
}

document.addEventListener('input', update);
get('settings').addEventListener('submit', (event) => event.preventDefault());
window.addEventListener('resize', update);
update();
