// The formulas from the assignment. No page code here, only calculations.

// People are whole numbers, so round up. The small subtraction stops tiny
// floating point errors (e.g. 25.000000001) from adding an extra person.
function roundUp(number) {
  return Math.ceil(number - 1e-9);
}

function calculateFunnel(revenue, orderValue, leadRate, prospectRate) {
  const customers = roundUp(revenue / orderValue);        // Formula 01
  const leads = roundUp(customers * 100 / leadRate);      // Formula 02
  const prospects = roundUp(leads * 100 / prospectRate);  // Formula 03

  return { customers, leads, prospects };
}

// Number of campaign months. A started month counts as a whole one.
function countMonths(start, end) {
  const [startYear, startMonth, startDay] = start.split('-').map(Number);
  const [endYear, endMonth, endDay] = end.split('-').map(Number);

  const months = (endYear - startYear) * 12 + (endMonth - startMonth);
  return endDay > startDay ? months + 1 : Math.max(months, 1);
}

// Running totals: month 1 has a small share, the last month has everything.
function splitByMonth(funnel, months) {
  const rows = [];

  for (let month = 1; month <= months; month++) {
    const share = month / months;
    rows.push({
      month,
      prospects: Math.round(funnel.prospects * share),
      leads: Math.round(funnel.leads * share),
      customers: Math.round(funnel.customers * share),
    });
  }

  return rows;
}
