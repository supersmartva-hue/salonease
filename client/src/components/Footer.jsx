export default function Footer() {
  return (
    <footer>
      <div className="foot">
        <div className="brand">
          <a className="logo" href="#top">
            <span className="mark">S</span>
            <span style={{ color: '#fff' }}>
              <b>SalonEase</b>
              <small>Book · Beauty · Relax</small>
            </span>
          </a>
          <p>
            A single-salon booking experience — beautiful for customers,
            effortless for the owner.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#stylists">Stylists</a>
          <a href="#book">Book now</a>
        </div>
        <div>
          <h4>Visit</h4>
          <p>Gulberg III, Lahore</p>
          <p>Mon – Sat · 10am – 8pm</p>
          <p>Sunday · Closed</p>
        </div>
        <div>
          <h4>Contact</h4>
          <a href="tel:+923000000000">+92 300 0000000</a>
          <a href="mailto:hello@salonease.pk">hello@salonease.pk</a>
          <a href="#top">Instagram</a>
        </div>
      </div>
      <div className="copy">
        <span>© 2026 SalonEase. All rights reserved.</span>
        <span>Designed &amp; built by Nadia Mahak</span>
      </div>
    </footer>
  );
}
