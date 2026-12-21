const DAY = 86400000; // milliseconds in one day

// "2026-10-20" → a timestamp at midnight UTC (UTC avoids daylight-saving surprises)
const toUTC = (dateString) => {
  const [year, month, day] = dateString.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

// both the first and the last day count
export const daysBetweenInclusive = (from, to) =>
  Math.round((toUTC(to) - toUTC(from)) / DAY) + 1;

// how many days of this leave fall inside one calendar year
export const overlapDays = (from, to, year) => {
  const start = Math.max(toUTC(from), Date.UTC(year, 0, 1));
  const end = Math.min(toUTC(to), Date.UTC(year, 11, 31));
  return end < start ? 0 : Math.round((end - start) / DAY) + 1;
};

// every year a leave touches, e.g. 30 Dec 2027 to 2 Jan 2028 gives [2027, 2028]
export const yearsTouched = (from, to) => {
  const years = [];
  for (let year = Number(from.slice(0, 4)); year <= Number(to.slice(0, 4)); year++) {
    years.push(year);
  }
  return years;
};