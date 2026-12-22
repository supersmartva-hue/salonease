import { useState } from 'react';
import { Clock } from 'lucide-react';
import { SERVICES, rs } from '../data/salon.js';

const CATS = ['All', ...new Set(SERVICES.map((s) => s.cat))];

export default function Services({ onBook }) {
  const [cat, setCat] = useState('All');
  const shown = SERVICES.filter((s) => cat === 'All' || s.cat === cat);

  return (
    <section className="services" id="services">
      <div className="sec-head reveal">
        <div className="eyebrow">The Menu</div>
        <h2>
          Services &amp; <em>rituals</em>
        </h2>
        <p>
          Every treatment includes a consultation, premium products and a moment
          of calm. Tap a service to start booking it right away.
        </p>
      </div>

      <div className="filters reveal">
        {CATS.map((c) => (
          <button
            key={c}
            className={`chip${cat === c ? ' active' : ''}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="svc-grid">
        {shown.map((s, i) => (
          <article className={`svc reveal in d${i % 3} pop`} key={`${cat}-${s.id}`}>
            <div className="img">
              <img src={s.img} alt={s.name} loading="lazy" />
              <span className="tag">{s.cat}</span>
            </div>
            <div className="body">
              <h3>
                {s.name}
                <span className="price">{rs(s.price)}</span>
              </h3>
              <p>{s.desc}</p>
              <div className="meta">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} /> {s.dur} min
                </span>
                <button className="book-link" onClick={() => onBook(s)}>
                  Book this →
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
