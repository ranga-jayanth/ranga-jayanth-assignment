import { Info, Calculator, Hash, Landmark, Scale, ShieldCheck } from 'lucide-react';
import { FeatureCard, SectionHead } from './ui.jsx';

export default function Customs() {
  return (
    <section id="customs" className="section" aria-labelledby="customs-title">
      <div className="container">
        <SectionHead eyebrow="Border formalities" title="Customs & Trade Compliance" id="customs-title">
          Every country applies its own rules at the border. We help you understand what applies
          to your goods before they ship, so clearance is planned rather than improvised.
        </SectionHead>

        <div className="grid-five">
          <FeatureCard icon={Landmark} title="Customs Clearance Coordination" text="We coordinate with licensed customs brokers at origin and destination so declarations are filed correctly and on time." index={0} />
          <FeatureCard icon={Scale} title="Import / Export Regulations" text="Guidance on restricted items, licensing requirements and country-specific rules that apply to your goods." index={1} />
          <FeatureCard icon={Hash} title="HS Code Classification Support" text="Help identifying the Harmonized System code that matches your product description and intended use." index={2} />
          <FeatureCard icon={Calculator} title="Duties and Tax Information" text="Indicative information on customs duties, taxes and other charges so landed cost can be estimated in advance." index={3} />
          <FeatureCard icon={ShieldCheck} title="Trade Compliance Documentation" text="Preparation checks on declarations, certificates and supporting papers before they are submitted." index={4} />
        </div>

        <p className="notice" data-reveal>
          <Info aria-hidden="true" />
          <span>
            Duty, tax and classification information is provided as guidance. The final assessment
            always rests with the customs authority of the importing or exporting country.
          </span>
        </p>
      </div>
    </section>
  );
}
