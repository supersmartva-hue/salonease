import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  ['About', '#about'],
  ['Services', '#services'],
  ['Stylists', '#stylists'],
  ['Gallery', '#gallery'],
  ['Reviews', '#reviews'],
  ['Owner', '#admin'],
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={scrolled ? 'scrolled' : ''}>
      <a className="logo" href="#top">
        <span className="mark">S</span>
        <span>
          <b>SalonEase</b>
          <small>Book · Beauty · Relax</small>
        </span>
      </a>
      <div className={`navlinks${open ? ' open' : ''}`}>
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </div>
      <a className="btn" href="#book">
        Book Now
      </a>
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>
        {open ? <X size={26} /> : <Menu size={26} />}
      </button>
    </nav>
  );
}
