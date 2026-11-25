import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Notice from "../components/Notice.jsx";
import { today, thisMonth, rupees } from "../utils.js";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const emptyPlan = { name: "", type: "veg", mealsPerDay: 1, pricePerMeal: 80, durationDays: 30 };

function MenuEditor({ plan, onSave }) {
  const [menu, setMenu] = useState(() =>
    Object.fromEntries(DAYS.map((d) => [d, plan.weeklyMenu?.find((m) => m.day === d)?.items || ""]))
  );
  return (
    <details>
      <summary>Weekly menu</summary>
      <div className="menu-grid">
        {DAYS.map((d) => (
          <label key={d}>{d}
            <input value={menu[d]} placeholder="e.g. Dal, 4 roti, sabzi, rice" onChange={(e) => setMenu({ ...menu, [d]: e.target.value })} />
          </label>
        ))}
      </div>
      <button className="btn" onClick={() => onSave(plan._id, DAYS.map((d) => ({ day: d, items: menu[d] })))}>Save menu</button>
    </details>
  );
}

export default function CookDashboard() {
  const { api } = useAuth();
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(emptyPlan);
  const [date, setDate] = useState(today());
  const [daily, setDaily] = useState(null);
  const [month, setMonth] = useState(thisMonth());
  const [earn, setEarn] = useState(null);
  const [msg, setMsg] = useState(null);
  const flash = (type, text) => setMsg({ type, text });

  const loadPlans = useCallback(async () => {
    try { setPlans(await api("/plans?mine=1")); } catch (e) { flash("error", e.message); }
  }, [api]);

  const loadDaily = useCallback(async () => {
    try { setDaily(await api(`/deliveries?date=${date}`)); } catch (e) { flash("error", e.message); }
  }, [api, date]);

  const loadEarn = useCallback(async () => {
    try { setEarn(await api(`/bill/cook?month=${month}`)); } catch (e) { flash("error", e.message); }
  }, [api, month]);

  useEffect(() => { loadPlans(); }, [loadPlans]);
  useEffect(() => { loadDaily(); }, [loadDaily]);
  useEffect(() => { loadEarn(); }, [loadEarn]);

  const num = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const createPlan = async (e) => {
    e.preventDefault();
    try {
      await api("/plans", { method: "POST", body: { ...form, mealsPerDay: +form.mealsPerDay, pricePerMeal: +form.pricePerMeal, durationDays: +form.durationDays } });
      setForm(emptyPlan);
      flash("ok", "Plan published");
      loadPlans();
    } catch (err) { flash("error", err.message); }
  };

  const toggleActive = async (p) => {
    try { await api(`/plans/${p._id}`, { method: "PUT", body: { active: !p.active } }); loadPlans(); }
    catch (err) { flash("error", err.message); }
  };

  const saveMenu = async (id, weeklyMenu) => {
    try { await api(`/plans/${id}/menu`, { method: "PUT", body: { weeklyMenu } }); flash("ok", "Menu saved"); loadPlans(); }
    catch (err) { flash("error", err.message); }
  };

  const mark = async (id, done) => {
    try { await api(`/deliveries/${id}/${done ? "done" : "undo"}`, { method: "PATCH" }); loadDaily(); loadEarn(); }
    catch (err) { flash("error", err.message); }
  };

  return (
    <div className="stack">
      <h1>Kitchen</h1>
      <Notice msg={msg} />

      <section>
        <div className="row between">
          <h2>Delivery list</h2>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="card">
          {daily && (
            <p className="muted">{daily.delivered} of {daily.total} delivered. Paused days and expired plans are left out automatically.</p>
          )}
          {daily && daily.list.length === 0 && <p>No deliveries on {date}.</p>}
          {daily && daily.list.length > 0 && (
            <table>
              <thead><tr><th>Customer</th><th>Address</th><th>Plan</th><th>Meals</th><th></th></tr></thead>
              <tbody>
                {daily.list.map((l) => (
                  <tr key={l._id} className={l.status === "delivered" ? "done" : ""}>
                    <td>{l.customer?.name}<br /><small className="muted">{l.customer?.phone}</small></td>
                    <td>{l.customer?.address}</td>
                    <td>{l.subscription?.plan?.name} <small className={`tag ${l.subscription?.plan?.type}`}>{l.subscription?.plan?.type}</small></td>
                    <td>{l.subscription?.mealsPerDay}</td>
                    <td>
                      {l.status === "delivered"
                        ? <button className="btn ghost" onClick={() => mark(l._id, false)}>Undo</button>
                        : <button className="btn" onClick={() => mark(l._id, true)}>Mark delivered</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section>
        <h2>Publish a plan</h2>
        <form className="card form-grid" onSubmit={createPlan}>
          <label>Plan name<input required value={form.name} onChange={num("name")} placeholder="Ghar ka khana lunch" /></label>
          <label>Type
            <select value={form.type} onChange={num("type")}><option value="veg">Veg</option><option value="nonveg">Non-veg</option></select>
          </label>
          <label>Meals per day<input type="number" min={1} max={3} value={form.mealsPerDay} onChange={num("mealsPerDay")} /></label>
          <label>Price per meal (₹)<input type="number" min={1} value={form.pricePerMeal} onChange={num("pricePerMeal")} /></label>
          <label>Duration (days)<input type="number" min={1} value={form.durationDays} onChange={num("durationDays")} /></label>
          <button className="btn">Publish plan</button>
        </form>
      </section>

      <section>
        <h2>My plans</h2>
        <div className="grid">
          {plans.map((p) => (
            <article className="card" key={p._id}>
              <h3>{p.name} <small className={`tag ${p.type}`}>{p.type}</small></h3>
              <p>{rupees(p.pricePerMeal)} per meal · {p.mealsPerDay}/day · {p.durationDays} days</p>
              <MenuEditor plan={p} onSave={saveMenu} />
              <button className="btn ghost" onClick={() => toggleActive(p)}>{p.active ? "Hide from customers" : "Show to customers"}</button>
            </article>
          ))}
          {plans.length === 0 && <p className="muted">You have not published any plans yet.</p>}
        </div>
      </section>

      <section>
        <div className="row between">
          <h2>Earnings (delivered meals only)</h2>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <div className="card">
          {earn && earn.rows.length === 0 && <p className="muted">No delivered meals in {month}.</p>}
          {earn && earn.rows.length > 0 && (
            <table>
              <thead><tr><th>Customer</th><th>Days delivered</th><th>Amount</th></tr></thead>
              <tbody>{earn.rows.map((r) => <tr key={r.customer}><td>{r.customer}</td><td>{r.daysDelivered}</td><td>{rupees(r.total)}</td></tr>)}</tbody>
              <tfoot><tr><td colSpan={2}>Total</td><td>{rupees(earn.grandTotal)}</td></tr></tfoot>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
