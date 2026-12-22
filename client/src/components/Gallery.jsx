const SHOTS = [
  { cls: 'g-tall', img: 'photo-1522337660859-02fbefca4702', alt: 'Makeup artistry', cap: 'Bridal artistry' },
  { cls: '', img: 'photo-1604654894610-df63bc536371', alt: 'Nail studio', cap: 'The nail studio' },
  { cls: '', img: 'photo-1560066984-138dadb4c035', alt: 'Salon interior', cap: 'Our space' },
  { cls: 'g-tall', img: 'photo-1487412947147-5cebf100ffc2', alt: 'Glow facial', cap: 'Signature glow' },
  { cls: 'g-wide', img: 'photo-1521590832167-7bcbfaa6381f', alt: 'Styling chairs', cap: 'The styling floor' },
  { cls: '', img: 'photo-1512496015851-a90fb38ba796', alt: 'Beauty products', cap: 'Premium products' },
];

export default function Gallery() {
  return (
    <section id="gallery">
      <div className="sec-head reveal">
        <div className="eyebrow">Inside SalonEase</div>
        <h2>
          Moments of <em>calm</em>
        </h2>
        <p>Warm light, soft music, and details considered down to the last petal.</p>
      </div>
      <div className="gallery">
        {SHOTS.map((s, i) => (
          <figure className={`${s.cls} reveal d${i % 4}`} key={s.cap}>
            <img
              src={`https://images.unsplash.com/${s.img}?q=80&w=1200&auto=format&fit=crop`}
              alt={s.alt}
              loading="lazy"
            />
            <figcaption>{s.cap}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
