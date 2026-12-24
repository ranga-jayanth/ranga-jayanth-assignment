import { ArrowRight, Building2, Check, Factory, Handshake } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { SectionHead, usePrefersReducedMotion } from './ui.jsx';

// Points on the decorative globe (viewBox 0 0 400 400) and the arcs between them.
const NODES = [
  [118, 150], [205, 108], [288, 168], [150, 252], [250, 262], [316, 236], [86, 214],
];
const ARCS = [
  'M118 150 Q160 70 205 108',
  'M205 108 Q262 96 288 168',
  'M118 150 Q110 215 150 252',
  'M150 252 Q200 300 250 262',
  'M288 168 Q318 196 316 236',
  'M86 214 Q150 170 250 262',
  'M205 108 Q240 190 250 262',
];

// Meridian half-widths over one turn of the globe (a cosine, sampled), so the
// longitude lines sweep across the sphere as if it were rotating.
const SPIN = '160;148;113;61;0;61;113;148;160';

function Globe() {
  const still = usePrefersReducedMotion();
  return (
    <svg className="globe" viewBox="0 0 400 400" role="img" aria-label="Illustration of trade routes linking points around a globe">
      <defs>
        <radialGradient id="globe-fill" cx="35%" cy="30%" r="75%">
          <stop offset="0" style={{ stopColor: 'color-mix(in srgb, var(--charcoal) 82%, var(--orange))' }} />
          <stop offset="1" style={{ stopColor: 'var(--charcoal)' }} />
        </radialGradient>
        <linearGradient id="arc-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--orange-dark)' }} />
          <stop offset="1" style={{ stopColor: 'var(--orange)' }} />
        </linearGradient>
        <radialGradient id="cargo-glow">
          <stop offset="0" style={{ stopColor: 'var(--peach-deep)' }} />
          <stop offset="0.45" stopOpacity="0.55" style={{ stopColor: 'var(--orange)' }} />
          <stop offset="1" stopOpacity="0" style={{ stopColor: 'var(--orange)' }} />
        </radialGradient>
      </defs>
      <circle className="globe__halo" cx="200" cy="200" r="188" />
      <circle cx="200" cy="200" r="160" fill="url(#globe-fill)" style={{ stroke: 'color-mix(in srgb, var(--orange) 40%, transparent)' }} />
      <g className="globe__grid">
        {/* Longitude lines: four of them, a quarter-turn apart, sweeping round */}
        {[0, 1, 2, 3].map((n) => (
          <ellipse key={`m${n}`} cx="200" cy="200" rx={[160, 113, 0, 113][n]} ry="160">
            {!still && <animate attributeName="rx" values={SPIN} dur="28s" begin={`${n * -3.5}s`} repeatCount="indefinite" />}
          </ellipse>
        ))}
        {[40, 80, 120].map((ry) => <ellipse key={`p${ry}`} cx="200" cy="200" rx="160" ry={ry} />)}
        <line x1="40" y1="200" x2="360" y2="200" />
      </g>
      {ARCS.map((d, i) => (
        <path key={d} className="globe__arc" d={d} style={{ animationDelay: `${i * -1.2}s` }} />
      ))}
      {/* A consignment travelling each route, fading in at origin and out at destination */}
      {!still && ARCS.map((d, i) => (
        <g key={`c${d}`} opacity="0">
          <circle r="9" fill="url(#cargo-glow)" />
          <circle r="2.6" style={{ fill: 'var(--peach)' }} />
          <animateMotion path={d} dur={`${5 + (i % 3)}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.2 1" />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur={`${5 + (i % 3)}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" />
        </g>
      ))}
      {NODES.map(([cx, cy], i) => (
        <g key={`${cx}-${cy}`}>
          <circle className="globe__pulse" cx={cx} cy={cy} r="5" style={{ animationDelay: `${i * 0.4}s` }} />
          <circle className="globe__node" cx={cx} cy={cy} r="4" />
        </g>
      ))}
    </svg>
  );
}

function Point({ text }) {
  return <li><Check aria-hidden="true" /> {text}</li>;
}

/** Buyer / supplier card. `children` are its <Point> items. */
function NetworkCard({ icon: Icon, title, text, cta, type, delay, children }) {
  const { requestEnquiry } = useEnquiry();
  return (
    <article className="card card--dark network-card" data-reveal style={{ '--d': delay }}>
      <span className="icon-badge icon-badge--dark" aria-hidden="true"><Icon /></span>
      <h3>{title}</h3>
      <p>{text}</p>
      <ul className="check-list">{children}</ul>
      <button type="button" className="btn btn--ghost btn--block" onClick={() => requestEnquiry({ type })}>
        {cta} <ArrowRight aria-hidden="true" />
      </button>
    </article>
  );
}

export default function Network() {
  const { requestEnquiry } = useEnquiry();
  return (
    <section id="network" className="section section--dark network" aria-labelledby="network-title">
      <div className="container">
        <SectionHead eyebrow="Global network" title="Global Buyers & Suppliers" id="network-title">
          Trade happens when the right buyer meets the right supplier. Neon sits between the two —
          introducing, coordinating and following through.
        </SectionHead>

        <div className="network__layout">
          <div className="network__globe" data-reveal>
            <Globe />
          </div>

          <div className="network__cards">
            <NetworkCard
              icon={Building2}
              title="International Buyer Network"
              text="Importers, distributors and procurement teams looking for dependable sources of supply."
              cta="Submit a buyer enquiry"
              type="Import Enquiry"
              delay="0ms"
            >
              <Point text="Share your product requirement" />
              <Point text="Receive matched supplier options" />
              <Point text="Compare offers on equal terms" />
            </NetworkCard>
            <NetworkCard
              icon={Factory}
              title="Global Supplier Network"
              text="Manufacturers, producers and exporters who want to reach buyers in new markets."
              cta="Submit a supplier enquiry"
              type="Export Enquiry"
              delay="100ms"
            >
              <Point text="Present your product range" />
              <Point text="Respond to live buyer requirements" />
              <Point text="Get support with export paperwork" />
            </NetworkCard>
          </div>
        </div>

        <div className="partner-band" data-reveal>
          <span className="icon-badge icon-badge--solid" aria-hidden="true"><Handshake /></span>
          <div>
            <h3>Business Partnership Opportunities</h3>
            <p>
              Freight forwarders, customs brokers, inspection agencies and trading houses are
              welcome to register their interest in working with Neon.
            </p>
          </div>
          <button type="button" className="btn btn--primary" onClick={() => requestEnquiry({ type: 'Business Partnership' })}>
            Register as a partner <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
