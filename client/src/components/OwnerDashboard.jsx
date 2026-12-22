import { useEffect, useState } from 'react';
import { TODAY } from '../data/salon.js';
import { api } from '../services/api.js';

// Owner dashboard (plan §9). If the backend is reachable AND the owner is
// logged in as admin, today's real appointments are shown; otherwise the
// demo preview rows are shown exactly as before.
export default function OwnerDashboard() {
  const [rows, setRows] = useState(null); // null = demo preview

  useEffect(() => {
    let cancelled = false;
    api.getToday()
      .then((appts) => {
        if (cancelled || !Array.isArray(appts)) return;
        setRows(appts.map((a) => ({
          time: new Date(a.startAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          customer: a.customer?.name || 'Customer',
          service: a.service?.name || '—',
          stylist: (a.employee?.displayName || '—').split(' ')[0],
          status: a.status.charAt(0) + a.status.slice(1).toLowerCase().replace('_', '-'),
          tone: a.status === 'CONFIRMED' ? 'ok' : 'wait',
          price: a.priceAtBooking || 0,
          confirmed: a.status === 'CONFIRMED',
        })));
      })
      .catch(() => { if (!cancelled) setRows(null); });
    return () => { cancelled = true; };
  }, []);

  const live = rows !== null;
  const displayRows = live ? rows : TODAY;
  const kpi = live
    ? {
        total: rows.length,
        confirmed: rows.filter((r) => r.confirmed).length,
        stylists: new Set(rows.map((r) => r.stylist)).size,
        expected: rows.filter((r) => r.confirmed).reduce((s, r) => s + r.price, 0),
      }
    : null;
  return (
    <section id="admin">
      <div className="sec-head reveal">
        <div className="eyebrow">For the Owner</div>
        <h2>
          Today at <em>SalonEase</em>
        </h2>
        <p>
          A peek at the owner dashboard from your project plan — who is coming,
          when, and with whom. This updates itself as bookings arrive.
        </p>
      </div>
      <div className="admin-card reveal">
        <div className="admin-top">
          <h3>Today's overview</h3>
          <span className="live">
            <i /> Live
          </span>
        </div>
        <div className="kpis">
          <div className="kpi">
            {live ? <b>{kpi.total}</b> : <b data-count="18">0</b>}
            <span>Appointments</span>
          </div>
          <div className="kpi">
            {live ? <b>{kpi.confirmed}</b> : <b data-count="14">0</b>}
            <span>Confirmed</span>
          </div>
          <div className="kpi">
            {live ? <b>{kpi.stylists}</b> : <b data-count="4">0</b>}
            <span>Stylists on floor</span>
          </div>
          <div className="kpi">
            <b>
              Rs {live ? kpi.expected.toLocaleString('en-PK') : <span data-count="96500">0</span>}
            </b>
            <span>Expected today</span>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Customer</th>
                <th>Service</th>
                <th className="hide-m">Stylist</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((r) => (
                <tr key={r.time + r.customer}>
                  <td>
                    <b style={{ fontFamily: 'var(--serif)', fontWeight: 500 }}>{r.time}</b>
                  </td>
                  <td>{r.customer}</td>
                  <td>{r.service}</td>
                  <td className="hide-m">{r.stylist}</td>
                  <td>
                    <span className={`pill ${r.tone}`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
