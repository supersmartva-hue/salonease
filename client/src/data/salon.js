// SalonEase data — mirrors the project plan.
// Later, services/stylists will come from GET /api/services and /api/employees.

export const SERVICES = [
  { id: 1, name: 'Signature Haircut', cat: 'Hair', price: 2500, dur: 60, desc: 'Consultation, precision cut, wash and a soft blow-dry finish.', img: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=900&auto=format&fit=crop' },
  { id: 2, name: 'Balayage & Colour', cat: 'Hair', price: 12000, dur: 150, desc: 'Hand-painted colour with gloss treatment and styling.', img: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=900&auto=format&fit=crop' },
  { id: 3, name: 'Keratin Smooth', cat: 'Hair', price: 15000, dur: 180, desc: 'Frizz-free, glass-like shine that lasts for months.', img: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=900&auto=format&fit=crop' },
  { id: 4, name: 'Glow Facial', cat: 'Skin', price: 4500, dur: 75, desc: 'Deep cleanse, gentle exfoliation and a radiance mask.', img: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=900&auto=format&fit=crop' },
  { id: 5, name: 'HydraFacial', cat: 'Skin', price: 9000, dur: 60, desc: 'Medical-grade hydration for instant, lit-from-within skin.', img: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=900&auto=format&fit=crop' },
  { id: 6, name: 'Bridal Makeup', cat: 'Makeup', price: 35000, dur: 180, desc: 'HD bridal look, hairstyling, lashes and draping included.', img: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=900&auto=format&fit=crop' },
  { id: 7, name: 'Party Makeup', cat: 'Makeup', price: 8000, dur: 90, desc: 'Soft glam or full glam — camera-ready, all evening.', img: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=900&auto=format&fit=crop' },
  { id: 8, name: 'Gel Manicure', cat: 'Nails', price: 3000, dur: 60, desc: 'Shaping, cuticle care and long-wear gel colour.', img: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=900&auto=format&fit=crop' },
  { id: 9, name: 'Spa Pedicure', cat: 'Nails', price: 3500, dur: 75, desc: 'Soak, scrub, massage and polish — pure relaxation.', img: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=900&auto=format&fit=crop' },
];

export const STYLISTS = [
  { id: 1, name: 'Mina Ahmed', role: 'Creative Director · Hair', rating: '5.0', bio: '12 years crafting cuts and colour that grow out beautifully.', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=800&auto=format&fit=crop', cats: ['Hair'] },
  { id: 2, name: 'Noor Fatima', role: 'Makeup Artist', rating: '4.9', bio: 'Bridal specialist known for soft, timeless glam.', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=800&auto=format&fit=crop', cats: ['Makeup', 'Skin'] },
  { id: 3, name: 'Sara Iqbal', role: 'Skin Therapist', rating: '4.9', bio: 'Facials and HydraFacial expert with a gentle touch.', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop', cats: ['Skin', 'Nails'] },
  { id: 4, name: 'Hira Shahid', role: 'Nail Artist', rating: '5.0', bio: 'Minimal art, perfect gel, and pedicures worth travelling for.', img: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=800&auto=format&fit=crop', cats: ['Nails', 'Hair'] },
];

export const REVIEWS = [
  { t: 'Booked at midnight, confirmed in seconds. Mina understood my hair better than I do — best cut I have had in Lahore.', w: 'Ayesha K. · Signature Haircut' },
  { t: 'My bridal makeup lasted 14 hours and still looked fresh in every photo. Noor is pure magic.', w: 'Mahnoor S. · Bridal Makeup' },
  { t: 'The salon feels like a five-star hotel and booking feels like ordering coffee. Effortless.', w: 'Zainab R. · HydraFacial' },
  { t: 'Finally, a salon that respects my time. I arrive, my chair is ready, my stylist is ready.', w: 'Fatima A. · Gel Manicure' },
];

// Owner dashboard preview rows (later: GET /api/admin/appointments/today)
export const TODAY = [
  { time: '09:00', customer: 'Ayesha K.', price: 4500, service: 'Glow Facial', stylist: 'Sara', status: 'Confirmed', tone: 'ok' },
  { time: '10:30', customer: 'Sarah A.', price: 8000, service: 'Party Makeup', stylist: 'Noor', status: 'Confirmed', tone: 'ok' },
  { time: '12:00', customer: 'Maria A.', price: 2500, service: 'Signature Haircut', stylist: 'Mina', status: 'Confirmed', tone: 'ok' },
  { time: '13:30', customer: 'Hina M.', price: 3000, service: 'Gel Manicure', stylist: 'Hira', status: 'Arriving', tone: 'wait' },
  { time: '15:00', customer: 'Dua F.', price: 12000, service: 'Balayage & Colour', stylist: 'Mina', status: 'Confirmed', tone: 'ok' },
  { time: '17:30', customer: 'Iqra N.', price: 3500, service: 'Spa Pedicure', stylist: 'Sara', status: 'Confirmed', tone: 'ok' },
];

export const rs = (n) => 'Rs ' + n.toLocaleString('en-PK');
