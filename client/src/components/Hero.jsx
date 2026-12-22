export default function Hero() {
  return (
    <header className="hero" id="top">
      <div className="hero-bg" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="sparkles" aria-hidden="true">
        {[...Array(14)].map((_, i) => (
          <i key={i} style={{ '--i': i }} />
        ))}
      </div>
      <div className="hero-in">
        <div className="eyebrow fade-up" style={{ animationDelay: '.15s' }}>
          Lahore · Est. 2026 · Ladies Salon &amp; Spa
        </div>
        <div className="script fade-up" style={{ animationDelay: '.3s' }}>
          welcome to
        </div>
        <h1 className="fade-up" style={{ animationDelay: '.45s' }}>
          Beauty, booked
          <br />
          in <em>moments.</em>
        </h1>
        <p className="lead fade-up" style={{ animationDelay: '.62s' }}>
          Step into a world of soft light, silk-soft hair and glowing skin. No phone calls, no waiting — choose your service, your stylist and your perfect time, and SalonEase confirms your appointment instantly.
        </p>
        <div className="hero-cta fade-up" style={{ animationDelay: '.78s' }}>
          <a className="btn solid" href="#book">
            Book Appointment →
          </a>
          <a className="btn" href="#services">
            Explore Services
          </a>
        </div>
        <div className="hero-stats fade-up" style={{ animationDelay: '.95s' }}>
          <div>
            <b data-count="12">0</b>
            <span>Expert Stylists</span>
          </div>
          <div>
            <b data-count="4800">0</b>
            <span>Happy Clients</span>
          </div>
          <div>
            <b>4.9★</b>
            <span>Average Rating</span>
          </div>
        </div>
      </div>
      <div className="scroll-hint">Scroll</div>
    </header>
  );
}
