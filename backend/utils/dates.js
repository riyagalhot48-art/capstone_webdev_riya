// All dates are "YYYY-MM-DD" strings in IST to avoid timezone off-by-one bugs.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const today = () => new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10);

const addDays = (dateStr, n) => {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !isNaN(new Date(s + "T00:00:00Z"));
const isMonth = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(s || "");
const currentMonth = () => today().slice(0, 7);

module.exports = { today, addDays, isDate, isMonth, currentMonth };
