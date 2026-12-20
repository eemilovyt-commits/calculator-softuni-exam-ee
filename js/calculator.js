// The formulas from the assignment. No page code here, only calculations.

// People are whole numbers, so round up. The small subtraction stops tiny
// floating point errors (e.g. 25.000000001) from adding an extra person.
function roundUp(number) {
  return Math.ceil(number - 1e-9);
}

// Formula 01: customers = revenue / average order value
function calculateCustomers(revenue, orderValue) {
  return roundUp(revenue / orderValue);
}

// Formula 02: leads = customers * 100 / lead response rate (in %)
function calculateLeads(customers, leadRate) {
  return roundUp(customers * 100 / leadRate);
}

// Formula 03: prospects = leads * 100 / prospect response rate (in %)
function calculateProspects(leads, prospectRate) {
  return roundUp(leads * 100 / prospectRate);
}

// Each formula uses the result of the one before it.
function calculateFunnel(revenue, orderValue, leadRate, prospectRate) {
  const customers = calculateCustomers(revenue, orderValue);
  const leads = calculateLeads(customers, leadRate);
  const prospects = calculateProspects(leads, prospectRate);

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
