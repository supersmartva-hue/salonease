import { useEffect, useState } from 'react';
import { REVIEWS } from '../data/salon.js';

export default function Reviews() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % REVIEWS.length), 5200);
    return () => clearInterval(t);
  }, [i]);

  return (
    <section className="reviews" id="reviews">
      <div className="sec-head center reveal">
        <div className="eyebrow">Kind Words</div>
        <h2>
          Loved by <em>Lahore</em>
        </h2>
      </div>
      <div className="review-box reveal">
        {REVIEWS.map((r, j) => (
          <div className={`review${j === i ? ' on' : ''}`} key={r.w}>
            <span className="q">“</span>
            <p>{r.t}</p>
            <div className="who">{r.w}</div>
            <div className="stars">★★★★★</div>
          </div>
        ))}
      </div>
      <div className="dots">
        {REVIEWS.map((r, j) => (
          <button
            key={r.w}
            className={j === i ? 'on' : ''}
            aria-label={`Review ${j + 1}`}
            onClick={() => setI(j)}
          />
        ))}
      </div>
    </section>
  );
}
