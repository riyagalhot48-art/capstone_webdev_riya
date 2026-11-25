// IST date helpers (dates are YYYY-MM-DD strings everywhere)
export const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
export const thisMonth = () => today().slice(0, 7);
export const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
