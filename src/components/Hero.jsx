import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, PackageCheck, Route, Send } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { SplitText } from './ui.jsx';
import QuotePanel from './QuotePanel.jsx';
import HeroMedia from './HeroMedia.jsx';

const SLIDE_MS = 3000;
const SLIDE_COUNT = 4;

/** Rotating service caption under the hero buttons. */
function Caption({ label, text }) {
  return (
    <div className="hero__caption-text" aria-live="polite">
      <strong>{label}</strong>
      <span>{text}</span>
    </div>
  );
}

function Highlight({ icon: Icon, title, text, delay }) {
  return (
    <li className="card card--dark hero__enter" style={{ '--d': delay }}>
      <span className="icon-badge icon-badge--dark" aria-hidden="true"><Icon /></span>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </li>
  );
}

export default function Hero() {
  const [index, setIndex] = useState(0);
  const { requestEnquiry } = useEnquiry();

  useEffect(() => {
    const timer = setTimeout(() => setIndex((i) => (i + 1) % SLIDE_COUNT), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index]);

  // Fit-to-screen: on desktop layouts the hero content is measured against the
  // space left under the header and, if it is taller, scaled down with CSS
  // `zoom` (which re-flows text, unlike a transform) so nothing is cut off at
  // the bottom of the first screen. Never below 70%, so text stays readable.
  const fitRef = useRef(null);
  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return undefined;
    const hero = el.parentElement;
    const desktop = window.matchMedia('(min-width: 64em)');
    let frame = 0;

    const apply = (value) => {
      if (value >= 0.995) {
        el.style.removeProperty('zoom');
        el.style.removeProperty('--fit');
      } else {
        el.style.zoom = value;
        el.style.setProperty('--fit', value);
      }
    };
    const fit = () => {
      frame = 0;
      apply(1);
      if (!desktop.matches) return;
      const cs = getComputedStyle(hero);
      const available = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      let scale = 1;
      // Two passes: scaling down also widens the columns, which shortens the content.
      for (let pass = 0; pass < 2; pass += 1) {
        const needed = el.offsetHeight * scale;
        if (needed <= available) break;
        scale = Math.max(0.7, scale * (available / needed));
        apply(scale);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };
    fit();
    document.fonts?.ready.then(schedule);
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="home"
      className="hero"
      aria-labelledby="hero-title"
    >
      <div className="hero__media" aria-hidden="true">
        <HeroMedia index={index} />
        <div className="hero__overlay" />
        <div className="hero__tone" />
      </div>

      <div className="hero__fit" ref={fitRef}>
      <div className="container hero__inner">
        <div className="hero__copy">
          <span className="eyebrow hero__enter" style={{ '--d': '80ms' }}>
            Export · Import · Logistics
          </span>
          <h1 id="hero-title">
            <SplitText text="Connecting markets. Moving global trade." accentFrom={2} />
          </h1>
          <p className="hero__lead hero__enter" style={{ '--d': '420ms' }}>
            Neon is an international export and import company. We source products, coordinate
            suppliers, prepare trade documentation and move cargo by sea, air and land — so your
            business can trade across borders with confidence.
          </p>

          <div className="hero__actions hero__enter" style={{ '--d': '520ms' }}>
            <button type="button" className="btn btn--primary btn--lg" onClick={() => requestEnquiry({ type: 'Business Quote' })}>
              Request a Business Quote <ArrowRight aria-hidden="true" />
            </button>
            <a className="btn btn--ghost btn--lg" href="#services">Explore Our Services</a>
          </div>

          <div className="hero__caption hero__enter" style={{ '--d': '620ms' }}>
            {index === 0 && <Caption label="Sea Freight" text="Full-container and part-load ocean shipments, coordinated from port of loading to port of discharge." />}
            {index === 1 && <Caption label="Air Freight" text="Time-sensitive cargo moved by air, with documentation prepared before the flight is booked." />}
            {index === 2 && <Caption label="Land Transportation" text="Road and rail links that connect factories, ports, warehouses and final delivery points." />}
            {index === 3 && <Caption label="Multi-modal Logistics" text="Sea, air and land legs combined into one planned route under a single point of coordination." />}
          </div>
        </div>

        <div className="hero__panel hero__enter" style={{ '--d': '360ms' }}>
          <QuotePanel />
        </div>
      </div>

      <div className="container">
        <ul className="hero__highlights">
          <Highlight icon={Send} title="Export" text="Take your products to international buyers with sourcing, paperwork and shipping aligned." delay="700ms" />
          <Highlight icon={PackageCheck} title="Import" text="Bring goods in from overseas suppliers with clear landed-cost and compliance guidance." delay="800ms" />
          <Highlight icon={Route} title="Logistics" text="Sea, air and land movements planned as one route, from pickup to final delivery." delay="900ms" />
        </ul>
      </div>
      </div>
    </section>
  );
}
