export default function About() {
  return (
    <section className="about" id="about">
      <div className="about-imgs reveal">
        <div className="frame" />
        <img
          className="main"
          src="https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=1200&auto=format&fit=crop"
          alt="Stylist at work in SalonEase"
        />
        <img
          className="small"
          src="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=900&auto=format&fit=crop"
          alt="Premium beauty products"
        />
        <div className="badge-rot">Book ✦ Beauty ✦ Relax ✦</div>
      </div>
      <div>
        <div className="sec-head reveal" style={{ marginBottom: 0 }}>
          <div className="eyebrow">Our Story</div>
          <h2>
            A quiet escape,
            <br />
            in the heart of <em>the city</em>
          </h2>
          <p>
            SalonEase began with one simple idea — a salon visit should feel calm
            from the very first click. Beautiful space, honest prices, and
            stylists who remember exactly how you like it.
          </p>
          <p>
            From a signature haircut to a radiant bridal glow, every visit is crafted with care — premium products, gentle hands, and a little golden luxury in every detail.
          </p>
        </div>
        <ul className="reveal d1">
          <li>
            <span>
              <b>Instant confirmation</b> — your slot is reserved the second you
              book, no calls needed.
            </span>
          </li>
          <li>
            <span>
              <b>Your stylist, your time</b> — pick a favourite expert or let us
              match you with whoever is free.
            </span>
          </li>
          <li>
            <span>
              <b>Honest, fixed pricing</b> — the price you see is the price you
              pay. Always.
            </span>
          </li>
        </ul>
        <a className="btn dark reveal d2" href="#stylists">
          Meet the Stylists →
        </a>
      </div>
    </section>
  );
}
