import { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { SERVICES, STYLISTS, rs } from '../data/salon.js';
import { api } from '../services/api.js';
// Backend wiring (plan §7–8): if the Express API is reachable, services,
// stylists, availability and booking confirmation come from the real
// database. If it is not reachable, the in-browser demo below is used,
// so the page keeps working without a backend.

const STEP_LABELS = ['Choose service', 'Pick a date', 'Stylist & time', 'Your details', 'Confirmed'];

function nextDates(count = 14) {
  const out = [];
  const d = new Date();
  while (out.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) out.push(new Date(d)); // salon closed Sundays
  }
  return out;
}

const dateStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const fmtDate = (d) =>
  d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

// Demo availability: a deterministic "booked" pattern per date + stylist,
// so changing either one visibly changes the free slots.
function demoSlots(date, stylist) {
  const seed = (date ? date.getDate() : 1) * 7 + (stylist === 'any' ? 3 : stylist * 11);
  const times = [];
  for (let h = 10; h < 20; h++) {
    times.push(`${h}:00`);
    if (h < 19) times.push(`${h}:30`);
  }
  return times.map((t, i) => ({ t, booked: (i * seed) % 5 === 0 || (i + seed) % 7 === 0 }));
}

export default function Booking({ preset, toast }) {
  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [date, setDate] = useState(null);
  const [stylist, setStylist] = useState('any');
  const [slot, setSlot] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);
  // Live backend state (null/false = demo mode)
  const [live, setLive] = useState(false);
  const [apiServices, setApiServices] = useState(null);
  const [apiStylists, setApiStylists] = useState(null);
  const [apiSlotTimes, setApiSlotTimes] = useState(null);

  const dates = useMemo(() => nextDates(), []);
  const servicesList = live && apiServices ? apiServices : SERVICES;
  const stylistsList = live && apiStylists ? apiStylists : STYLISTS;
  const eligible = useMemo(() => {
    if (!service) return stylistsList;
    const list = stylistsList.filter((p) => p.cats.includes(service.cat));
    return list.length ? list : stylistsList;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service, live, apiStylists]);
  const slots = useMemo(() => {
    const demo = demoSlots(date, stylist);
    if (live && apiSlotTimes) {
      // Same time grid, but booked = not in the real availability list.
      return demo.map(({ t }) => ({ t, booked: !apiSlotTimes.includes(t) }));
    }
    return demo;
  }, [date, stylist, live, apiSlotTimes]);
  const stylistName =
    stylist === 'any'
      ? 'Any available'
      : stylistsList.find((p) => p.id === stylist)?.name;

  // Try the real backend once. Success = live mode; failure = demo mode.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [svcs, emps] = await Promise.all([api.getServices(), api.getEmployees()]);
        if (cancelled || !svcs?.length || !emps?.length) return;
        setApiServices(svcs.map((s) => ({
          id: s.id, name: s.name, cat: s.category || 'Salon',
          price: s.price, dur: s.durationMinutes, desc: s.description, img: s.imageUrl,
        })));
        setApiStylists(emps.map((e) => ({
          id: e.id, name: e.displayName, role: e.title || 'Stylist',
          rating: e.rating != null ? Number(e.rating).toFixed(1) : '5.0',
          bio: e.bio, img: e.imageUrl, cats: e.categories || [],
        })));
        setLive(true);
      } catch {
        if (!cancelled) setLive(false); // backend offline -> demo behaviour
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Real availability for the chosen service + date + stylist.
  useEffect(() => {
    if (!live || !service || !date) { setApiSlotTimes(null); return; }
    let cancelled = false;
    api.getAvailability({
      serviceId: service.id,
      date: dateStr(date),
      employeeId: stylist === 'any' ? undefined : stylist,
    })
      .then((res) => { if (!cancelled) setApiSlotTimes((res.slots || []).map((s) => s.time)); })
      .catch(() => { if (!cancelled) { setLive(false); setApiSlotTimes(null); } });
    return () => { cancelled = true; };
  }, [live, service, date, stylist]);

  // "Book this" on a service card jumps in with that service preselected.
  useEffect(() => {
    if (!preset) return;
    const match = live && apiServices
      ? apiServices.find((s) => s.name === preset.name) || preset
      : preset;
    setService(match);
    setStylist('any');
    setSlot(null);
    setBooking(null);
    setStep(date ? 3 : 2);
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
    toast(
      <>
        <b>{preset.name}</b> selected — now pick your date ✦
      </>
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  const go = (s) => {
    setError('');
    setStep(s);
  };

  const pickService = (s) => {
    setService(s);
    setStylist('any');
    setSlot(null);
    setTimeout(() => go(2), 260);
  };
  const pickDate = (d) => {
    setDate(d);
    setSlot(null);
    setTimeout(() => go(3), 260);
  };

  const next = async () => {
    if (step === 1 && !service) return setError('Please choose a service to continue.');
    if (step === 2 && !date) return setError('Please pick a date.');
    if (step === 3 && !slot) return setError('Please choose an available time.');
    if (step === 4) {
      if (name.trim().length < 3) return setError('Please enter your full name.');
      if (phone.replace(/\D/g, '').length < 10)
        return setError('Please enter a valid phone number.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        return setError('Please enter a valid email for your confirmation.');
      const demoConfirm = () => {
        const code = 'SE-' + Math.random().toString(36).slice(2, 8).toUpperCase();
        setBooking({ code, name: name.trim(), phone: phone.trim(), email: email.trim() });
        go(5);
        toast(
          <>
            Booking <b>{code}</b> confirmed ✦ See you soon!
          </>
        );
      };
      if (!live) { demoConfirm(); return; }
      try {
        const appt = await api.createAppointment({
          serviceId: service.id,
          employeeId: stylist === 'any' ? undefined : stylist,
          date: dateStr(date),
          time: slot,
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerEmail: email.trim(),
          notes: notes.trim() || undefined,
        });
        setBooking({
          code: appt.bookingCode,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          emailSent: appt.emailSent,
          assigned: appt.employee?.displayName,
        });
        go(5);
        toast(
          <>
            Booking <b>{appt.bookingCode}</b> confirmed ✦ See you soon!
          </>
        );
      } catch (err) {
        if (err.status === 409) {
          // Slot was just taken — back to time choice with fresh slots.
          setError(err.message);
          setSlot(null);
          setApiSlotTimes(null);
          go(3);
          api.getAvailability({
            serviceId: service.id, date: dateStr(date),
            employeeId: stylist === 'any' ? undefined : stylist,
          }).then((res) => setApiSlotTimes((res.slots || []).map((s) => s.time))).catch(() => {});
        } else if (!err.status) {
          setLive(false);
          demoConfirm(); // backend went away -> demo behaviour
        } else {
          setError(err.message || 'Booking failed. Please try again.');
        }
      }
      return;
    }
    if (step === 5) {
      setService(null);
      setDate(null);
      setStylist('any');
      setSlot(null);
      setName('');
      setPhone('');
      setEmail('');
      setNotes('');
      setBooking(null);
      go(1);
      return;
    }
    go(step + 1);
  };

  return (
    <section className="booking" id="book">
      <div className="sec-head center reveal">
        <div className="eyebrow">Reservations</div>
        <h2>
          Book your <em>moment</em>
        </h2>
        <p>Four small steps. Under a minute. Confirmed instantly.</p>
      </div>

      <div className="book-card reveal">
        <aside className="book-side">
          <h3>
            Your appointment,
            <br />
            <em>beautifully simple.</em>
          </h3>
          <ol className="steps">
            {STEP_LABELS.map((label, i) => {
              const n = i + 1;
              return (
                <li key={label} className={n === step ? 'on' : n < step ? 'done' : ''}>
                  <span className="n">{n === 5 ? '✦' : n}</span>
                  {label}
                </li>
              );
            })}
          </ol>
          <div className="summary">
            <span>Service</span>
            <b>{service ? service.name : '—'}</b>
            <span>Date</span>
            <b>{date ? fmtDate(date) : '—'}</b>
            <span>Stylist · Time</span>
            <b>
              {stylistName}
              {slot ? ` · ${slot}` : ''}
            </b>
            {service && (
              <>
                <span>Total</span>
                <b>
                  {rs(service.price)} · {service.dur} min
                </b>
              </>
            )}
          </div>
        </aside>

        <div className="book-main">
          <div className="progress">
            <i style={{ width: `${step * 20}%` }} />
          </div>

          {step === 1 && (
            <div className="pane" key="s1">
              <h4>Choose a service</h4>
              <p className="sub">What are we treating you to today?</p>
              <div className="opt-grid">
                {servicesList.map((s) => (
                  <button
                    key={s.id}
                    className={`opt${service?.id === s.id ? ' sel' : ''}`}
                    onClick={() => pickService(s)}
                  >
                    <span>
                      <b>{s.name}</b>
                      <span>
                        {s.cat} · {s.dur} min
                      </span>
                    </span>
                    <span className="p">{rs(s.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="pane" key="s2">
              <h4>Pick a date</h4>
              <p className="sub">We are open Monday to Saturday, 10am – 8pm.</p>
              <div className="dates">
                {dates.map((d) => (
                  <button
                    key={d.toISOString()}
                    className={`date${date && +date === +d ? ' sel' : ''}`}
                    onClick={() => pickDate(d)}
                  >
                    <small>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</small>
                    <b>{d.getDate()}</b>
                    <small>{d.toLocaleDateString('en-GB', { month: 'short' })}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="pane" key="s3">
              <h4>Stylist &amp; time</h4>
              <p className="sub">
                Choose a favourite, or “Any available” and we will match you.
              </p>
              <div className="opt-grid" style={{ marginBottom: 26 }}>
                <button
                  className={`opt${stylist === 'any' ? ' sel' : ''}`}
                  onClick={() => {
                    setStylist('any');
                    setSlot(null);
                  }}
                >
                  <span>
                    <b>Any available</b>
                    <span>Fastest confirmation</span>
                  </span>
                  <span className="p">✦</span>
                </button>
                {eligible.map((p) => (
                  <button
                    key={p.id}
                    className={`opt${stylist === p.id ? ' sel' : ''}`}
                    onClick={() => {
                      setStylist(p.id);
                      setSlot(null);
                    }}
                  >
                    <span>
                      <b>{p.name}</b>
                      <span>{p.role}</span>
                    </span>
                    <span className="p">★ {p.rating}</span>
                  </button>
                ))}
              </div>
              <div className="slots">
                {slots.map(({ t, booked }) => (
                  <button
                    key={t}
                    className={`slot${slot === t ? ' sel' : ''}`}
                    disabled={booked}
                    onClick={() => setSlot(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="pane" key="s4">
              <h4>Your details</h4>
              <p className="sub">We will email your booking confirmation to you.</p>
              <div className="field">
                <label>Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ayesha Khan"
                  autoComplete="name"
                />
              </div>
              <div className="field">
                <label>Phone / WhatsApp</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03xx xxxxxxx"
                  autoComplete="tel"
                />
              </div>
              <div className="field">
                <label>Email for confirmation</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              <div className="field">
                <label>Notes for your stylist (optional)</label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Anything we should know?"
                />
              </div>
            </div>
          )}

          {step === 5 && booking && (
            <div className="pane" key="s5">
              <div className="success">
                <div className="ring">
                  <Check size={42} />
                </div>
                <h4>
                  You are booked, <em>{booking.name.split(' ')[0]}</em>
                </h4>
                <div className="code">{booking.code}</div>
                <p>
                  <b style={{ color: 'var(--ink)' }}>{service?.name}</b> with{' '}
                  {booking.assigned || (stylist === 'any' ? 'our first available stylist' : stylistName)}
                  <br />
                  {date && fmtDate(date)} at {slot} · {service && rs(service.price)}
                  <br />
                  {booking.emailSent ? `Confirmation email sent to ${booking.email}.` : `Confirmation will be emailed to ${booking.email}.`} Please arrive 5 minutes early.
                </p>
                <p style={{ marginTop: 14, fontSize: 14 }}>
                  Need to change plans? You can cancel free of charge up to 4 hours
                  before your appointment.
                </p>
              </div>
            </div>
          )}

          <p className="err">{error}</p>
          <div className="book-nav">
            <button
              className="link-btn"
              style={{ visibility: step > 1 && step < 5 ? 'visible' : 'hidden' }}
              onClick={() => go(Math.max(1, step - 1))}
            >
              ← Back
            </button>
            <button className="btn solid dark" onClick={next}>
              {step === 4
                ? 'Confirm Booking ✓'
                : step === 5
                  ? 'Book Another →'
                  : 'Continue →'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
