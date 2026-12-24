import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useEnquiry } from '../lib/enquiry.jsx';
import { SectionHead } from './ui.jsx';

const STEPS = 6;

function Step({ index, reached, title, text }) {
  return (
    <li className={`timeline__item${reached ? ' is-reached' : ''}`}>
      <span className="timeline__marker" aria-hidden="true">{index + 1}</span>
      <div className="timeline__card" data-reveal={index % 2 ? 'right' : 'left'}>
        <span className="timeline__step">Step {index + 1}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </li>
  );
}

/** Step-by-step timeline. The centre line fills as the visitor scrolls. */
export default function Process() {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0);
  const { requestEnquiry } = useEnquiry();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const line = window.innerHeight * 0.62;
      setProgress(Math.min(1, Math.max(0, (line - rect.top) / rect.height)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const reached = (i) => progress >= (i + 0.35) / STEPS;

  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="container">
        <SectionHead eyebrow="Our process" title="How Neon Global Trade Works" id="process-title">
          Six clear steps from your first message to delivered goods — you always know what
          happens next and what is needed from you.
        </SectionHead>

        <ol className="timeline" ref={ref} style={{ '--progress': progress }}>
          <Step index={0} reached={reached(0)} title="Submit Business Enquiry" text="Tell us whether you want to export, import or source a product. An enquiry takes a few minutes to complete." />
          <Step index={1} reached={reached(1)} title="Share Product Requirements" text="Provide the specification, quantity, destination and target timeline so we can scope the work accurately." />
          <Step index={2} reached={reached(2)} title="Supplier / Buyer Coordination" text="We approach suitable suppliers or buyers, clarify details on both sides and gather comparable offers." />
          <Step index={3} reached={reached(3)} title="Quotation & Confirmation" text="You receive a written quotation covering product, freight and terms. Work begins only after you confirm." />
          <Step index={4} reached={reached(4)} title="Documentation & Shipment" text="Trade documents are prepared, customs formalities are coordinated and the cargo is shipped by the agreed mode." />
          <Step index={5} reached={reached(5)} title="Delivery & Business Follow-up" text="We coordinate final delivery, confirm receipt with you and follow up on repeat or future requirements." />
        </ol>

        <div className="center-cta" data-reveal>
          <button type="button" className="btn btn--primary btn--lg" onClick={() => requestEnquiry({ type: 'Business Quote' })}>
            Begin with step one <ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
