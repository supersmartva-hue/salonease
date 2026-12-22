import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import About from './components/About.jsx';
import Services from './components/Services.jsx';
import Stylists from './components/Stylists.jsx';
import Booking from './components/Booking.jsx';
import Gallery from './components/Gallery.jsx';
import Reviews from './components/Reviews.jsx';
import OwnerDashboard from './components/OwnerDashboard.jsx';
import Cta from './components/Cta.jsx';
import Footer from './components/Footer.jsx';
import { useReveal, useCounters } from './hooks/useReveal.js';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [preset, setPreset] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef(null);

  useReveal();
  useCounters();

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 750);
    return () => clearTimeout(t);
  }, []);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 4200);
  }, []);

  // Fresh object each time so Booking's effect fires even for the same service.
  const bookService = useCallback((service) => setPreset({ ...service }), []);

  return (
    <>
      <div id="loader" className={loaded ? 'done' : ''}>
        <div className="mono">S</div>
        <div className="bar">
          <i />
        </div>
        <p>SalonEase</p>
      </div>

      <Navbar />
      <Hero />
      <Marquee />
      <About />
      <Services onBook={bookService} />
      <Stylists />
      <Booking preset={preset} toast={toast} />
      <Gallery />
      <Reviews />
      <OwnerDashboard />
      <Cta />
      <Footer />

      <div className={`toast${toastMsg ? ' show' : ''}`}>{toastMsg}</div>
    </>
  );
}
