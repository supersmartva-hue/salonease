const WORDS = ['Hair', 'Skin', 'Bridal', 'Nails', 'Makeup', 'Spa', 'Colour', 'Glow'];

export default function Marquee() {
  const row = (key) => (
    <span key={key} style={{ display: 'contents' }}>
      {WORDS.map((w) => (
        <span key={w} style={{ display: 'contents' }}>
          <span>{w}</span>
          <i>✦</i>
        </span>
      ))}
    </span>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row('a')}
        {row('b')}
      </div>
    </div>
  );
}
