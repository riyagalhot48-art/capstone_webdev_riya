import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import Notice from "../components/Notice.jsx";
import { thisMonth, rupees } from "../utils.js";

export default function AdminDashboard() {
  const { api, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState(null);
  const [month, setMonth] = useState(thisMonth());
  const [msg, setMsg] = useState(null);

  const loadUsers = useCallback(async () => {
    try { setUsers(await api("/admin/users")); } catch (e) { setMsg({ type: "error", text: e.message }); }
  }, [api]);

  const loadReport = useCallback(async () => {
    try { setReport(await api(`/admin/reports?month=${month}`)); } catch (e) { setMsg({ type: "error", text: e.message }); }
  }, [api, month]);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => { loadReport(); }, [loadReport]);

  const setRole = async (id, role) => {
    try { await api(`/admin/users/${id}/role`, { method: "PATCH", body: { role } }); setMsg({ type: "ok", text: "Role updated" }); loadUsers(); loadReport(); }
    catch (e) { setMsg({ type: "error", text: e.message }); }
  };

  return (
    <div className="stack">
      <h1>Admin</h1>
      <Notice msg={msg} />

      <section>
        <div className="row between">
          <h2>Reports</h2>
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        {report && (
          <div className="card">
            <p>
              Customers: <b>{report.users.customer || 0}</b> · Cooks: <b>{report.users.cook || 0}</b> · Admins: <b>{report.users.admin || 0}</b> ·
              Active subscriptions: <b>{report.activeSubs}</b> · Revenue in {report.month}: <b>{rupees(report.totalRevenue)}</b>
            </p>
            {report.perCook.length > 0 ? (
              <table>
                <thead><tr><th>Cook</th><th>Deliveries</th><th>Revenue</th></tr></thead>
                <tbody>{report.perCook.map((c) => <tr key={c.cook}><td>{c.cook}</td><td>{c.deliveries}</td><td>{rupees(c.revenue)}</td></tr>)}</tbody>
              </table>
            ) : <p className="muted">No delivered meals in this month.</p>}
          </div>
        )}
      </section>

      <section>
        <h2>Users</h2>
        <div className="card">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.phone}</td>
                  <td>
                    <select value={u.role} disabled={u._id === user.id} onChange={(e) => setRole(u._id, e.target.value)}>
                      <option value="customer">customer</option><option value="cook">cook</option><option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
