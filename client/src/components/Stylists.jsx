import { STYLISTS } from '../data/salon.js';

export default function Stylists() {
  return (
    <section className="stylists" id="stylists">
      <div className="sec-head center reveal">
        <div className="eyebrow">The Artists</div>
        <h2>
          Meet your <em>stylists</em>
        </h2>
        <p>
          Each stylist has her own services and schedule — SalonEase only shows
          times when your chosen expert is truly free.
        </p>
      </div>
      <div className="team">
        {STYLISTS.map((p, i) => (
          <div className={`person reveal d${i % 4}`} key={p.id}>
            <div className="ph">
              <img src={p.img} alt={p.name} loading="lazy" />
            </div>
            <h3>{p.name}</h3>
            <div className="role">{p.role}</div>
            <div className="stars">
              ★★★★★{' '}
              <span style={{ color: 'var(--muted)', letterSpacing: 0 }}>{p.rating}</span>
            </div>
            <p>{p.bio}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
