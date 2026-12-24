import { Building2, Globe, Handshake, MessagesSquare, ShieldCheck, Users } from 'lucide-react';
import { Counter, FeatureCard, ScrubText, SectionHead } from './ui.jsx';

export default function WhyNeon() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <div className="about-intro">
          <SectionHead align="left" eyebrow="About Neon" title="Why Businesses Choose Neon" id="about-title" />
          <div className="about-intro__text" data-reveal style={{ '--d': '120ms' }}>
            <ScrubText text="Neon is an export and import company that brings sourcing, procurement, documentation, customs coordination and freight together under one team. Businesses work with us because international trade involves many moving parts — and they want one partner accountable for all of them." />
            <ScrubText text="Whether you are shipping your first export order or adding a new supply country, the way we work stays the same: understand the requirement, set out the options clearly and coordinate every step through to delivery." />
          </div>
        </div>

        {/* Counters show the scope of the service offering described on this
            page. They are counts of real list items, not business statistics. */}
        <dl className="scope" data-reveal>
          <div className="scope__item">
            <dt>Core freight &amp; logistics services</dt>
            <dd><Counter value={5} /></dd>
          </div>
          <div className="scope__item">
            <dt>Product categories handled</dt>
            <dd><Counter value={14} /></dd>
          </div>
          <div className="scope__item">
            <dt>Supply-chain stages coordinated</dt>
            <dd><Counter value={8} /></dd>
          </div>
          <div className="scope__item">
            <dt>Transport modes: sea, air and land</dt>
            <dd><Counter value={3} /></dd>
          </div>
        </dl>
        <p className="scope__note" data-reveal>
          Figures describe the scope of services listed on this page. They are not shipment or
          performance statistics.
        </p>

        <div className="grid-three">
          <FeatureCard icon={Building2} title="Professional Business Approach" text="Structured processes, written quotations and documented agreements at every stage." index={0} />
          <FeatureCard icon={Globe} title="Global Trade Connectivity" text="We work across borders to connect buyers, suppliers and logistics providers." index={1} />
          <FeatureCard icon={ShieldCheck} title="Quality-focused Operations" text="Inspection and specification checks are built into the process, not added at the end." index={2} />
          <FeatureCard icon={MessagesSquare} title="Transparent Communication" text="Costs, timelines and risks are discussed openly before you commit." index={0} />
          <FeatureCard icon={Users} title="Customer-oriented Solutions" text="Each engagement is scoped around your product, market and budget." index={1} />
          <FeatureCard icon={Handshake} title="Reliable Business Coordination" text="One accountable point of contact from the first enquiry to delivery." index={2} />
        </div>
      </div>
    </section>
  );
}
